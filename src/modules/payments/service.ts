import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import { generateCode, signHmac } from "@/lib/security";
import { dispatchAutomationEvent } from "@/modules/automation/dispatcher";
import { ensureEnrollment } from "@/modules/enrollments/service";
import {
  convertFromIdr,
  getExchangeRates,
  type SupportedCurrency,
} from "@/modules/external-api/exchange-rate";
import { DokuSandboxAdapter } from "./providers/doku-adapter";
import { MockSandboxGateway } from "./providers/mock-gateway";
import type { PaymentGatewayProvider, PaymentWebhookPayload } from "./types";

export function getPaymentGateway(): PaymentGatewayProvider {
  if (env.paymentProvider === "doku") {
    return new DokuSandboxAdapter();
  }
  return new MockSandboxGateway();
}

export async function createOrderForCourse(params: {
  userId: string;
  userName: string;
  userEmail: string;
  courseId: string;
  currency?: SupportedCurrency;
  paymentMethod?: string;
}) {
  const course = await prisma.course.findUnique({
    where: { id: params.courseId },
  });
  if (!course || course.status !== "PUBLISHED") {
    throw new AppError("Kelas tidak tersedia untuk pendaftaran", 404, "COURSE_NOT_FOUND");
  }

  const alreadyEnrolled = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: params.userId, courseId: course.id } },
  });
  if (alreadyEnrolled) {
    return { mode: "ALREADY_ENROLLED" as const, courseSlug: course.slug };
  }

  if (course.priceIdr === 0) {
    await ensureEnrollment({ userId: params.userId, courseId: course.id });
    return { mode: "ENROLLED_FREE" as const, courseSlug: course.slug };
  }

  const currency = params.currency || "IDR";
  const fx = await getExchangeRates();
  const converted = convertFromIdr(course.priceIdr, currency, fx.rates);
  const displayAmount = formatCurrency(converted, currency);

  const gateway = getPaymentGateway();
  const orderCode = generateCode("INV");
  const paymentMethod = params.paymentMethod || "DOKU_CHECKOUT";
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 60 menit sesuai DOKU payment_due_date

  const charge = await gateway.createCharge({
    orderCode,
    amountIdr: course.priceIdr,
    currency,
    paymentMethod,
    customerName: params.userName,
    customerEmail: params.userEmail,
    courseTitle: course.title,
  });

  const order = await prisma.order.create({
    data: {
      orderCode,
      userId: params.userId,
      courseId: course.id,
      amountIdr: course.priceIdr,
      currency,
      displayAmount,
      status: "PENDING",
      provider: charge.provider,
      paymentMethod,
      externalRef: charge.externalRef,
      paymentUrl: charge.checkoutUrl,
      expiresAt,
      transactions: {
        create: {
          provider: charge.provider,
          eventType: "charge.created",
          status: "PENDING",
          payloadJson: JSON.stringify(charge.rawPayload),
        },
      },
    },
  });

  await dispatchAutomationEvent("order.created", {
    orderCode: order.orderCode,
    courseTitle: course.title,
    amountIdr: order.amountIdr,
    displayAmount: order.displayAmount,
    provider: order.provider,
    paymentMethod: order.paymentMethod,
    studentName: params.userName,
    studentEmail: params.userEmail,
    checkoutUrl: charge.checkoutUrl,
  });

  return {
    mode: "ORDER_CREATED" as const,
    order,
    checkoutUrl: charge.checkoutUrl,
  };
}

export async function processPaymentWebhook(
  rawBody: string,
  signature: string,
  payload: PaymentWebhookPayload,
  options?: { bypassSignatureForAdmin?: boolean; eventType?: string }
) {
  const gateway = getPaymentGateway();
  if (!options?.bypassSignatureForAdmin) {
    const valid = gateway.verifyWebhookSignature(rawBody, signature);
    if (!valid) {
      throw new AppError("Signature webhook tidak valid", 401, "INVALID_SIGNATURE");
    }
  }

  const order = await prisma.order.findUnique({
    where: { orderCode: payload.orderCode },
    include: {
      user: { select: { id: true, name: true, email: true } },
      course: { select: { id: true, title: true, slug: true } },
    },
  });
  if (!order) {
    throw new AppError("Order tidak ditemukan", 404, "ORDER_NOT_FOUND");
  }

  if (order.status === "PAID") {
    await ensureEnrollment({
      userId: order.userId,
      courseId: order.courseId,
      orderId: order.id,
    });
    return { order, idempotent: true };
  }

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: payload.status,
      externalRef: payload.externalRef || order.externalRef,
      paymentMethod: payload.paymentMethod || order.paymentMethod,
      paidAt: payload.status === "PAID" ? new Date(payload.paidAt || Date.now()) : null,
    },
  });

  await prisma.paymentTransaction.create({
    data: {
      orderId: order.id,
      provider: order.provider,
      eventType: options?.eventType || `webhook.${payload.status.toLowerCase()}`,
      status: payload.status,
      signature: signature || null,
      payloadJson: rawBody,
    },
  });

  if (payload.status === "PAID") {
    await ensureEnrollment({
      userId: order.userId,
      courseId: order.courseId,
      orderId: order.id,
    });

    await dispatchAutomationEvent("payment.paid", {
      orderCode: order.orderCode,
      courseTitle: order.course.title,
      courseSlug: order.course.slug,
      amountIdr: order.amountIdr,
      provider: order.provider,
      paymentMethod: updatedOrder.paymentMethod,
      externalRef: updatedOrder.externalRef,
      studentName: order.user.name,
      studentEmail: order.user.email,
      paidAt: updatedOrder.paidAt?.toISOString(),
    });
  } else {
    await dispatchAutomationEvent("payment.failed", {
      orderCode: order.orderCode,
      status: payload.status,
      courseTitle: order.course.title,
      studentName: order.user.name,
      studentEmail: order.user.email,
    });
  }

  return { order: updatedOrder, idempotent: false };
}

export async function syncDokuOrderStatus(orderCode: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { orderCode },
  });
  if (!order) {
    throw new AppError("Order tidak ditemukan", 404, "ORDER_NOT_FOUND");
  }
  if (order.userId !== userId && role !== "ADMIN") {
    throw new AppError("Akses order ditolak", 403, "FORBIDDEN");
  }

  const doku = new DokuSandboxAdapter();
  const statusRes = await doku.checkOrderStatus(orderCode);

  if (statusRes.mappedStatus !== "PENDING" && order.status === "PENDING") {
    const payload: PaymentWebhookPayload = {
      orderCode,
      status: statusRes.mappedStatus,
      externalRef: order.externalRef || orderCode,
      paymentMethod: statusRes.paymentMethod || order.paymentMethod,
      paidAt: statusRes.mappedStatus === "PAID" ? new Date().toISOString() : undefined,
    };
    await processPaymentWebhook(
      JSON.stringify(statusRes.raw),
      "doku-status-api-verified",
      payload,
      { bypassSignatureForAdmin: true, eventType: "doku.status.sync" }
    );
  }

  return statusRes;
}

export async function simulateMockPayment(params: {
  orderCode: string;
  userId: string;
  outcome: "PAID" | "FAILED" | "EXPIRED";
  paymentMethod?: string;
}) {
  const order = await prisma.order.findUnique({
    where: { orderCode: params.orderCode },
  });
  if (!order) {
    throw new AppError("Order tidak ditemukan", 404, "ORDER_NOT_FOUND");
  }
  if (order.userId !== params.userId) {
    throw new AppError("Anda tidak memiliki akses ke order ini", 403, "FORBIDDEN");
  }

  const webhookPayload: PaymentWebhookPayload = {
    orderCode: order.orderCode,
    status: params.outcome,
    externalRef: order.externalRef || generateCode("DOKU-SIM"),
    paymentMethod: params.paymentMethod || order.paymentMethod,
    paidAt: params.outcome === "PAID" ? new Date().toISOString() : undefined,
  };

  const rawBody = JSON.stringify(webhookPayload);
  const signature = signHmac(rawBody, env.paymentWebhookSecret);

  const result = await processPaymentWebhook(rawBody, signature, webhookPayload, {
    eventType: `sandbox.simulate.${params.outcome.toLowerCase()}`,
  });

  return {
    ...result,
    signature,
    payload: webhookPayload,
  };
}

export async function getOrderForCheckout(orderCode: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { orderCode },
    include: {
      course: {
        select: { id: true, title: true, slug: true, thumbnailUrl: true, durationLabel: true },
      },
      user: { select: { id: true, name: true, email: true } },
      transactions: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) {
    throw new AppError("Invoice tidak ditemukan", 404, "ORDER_NOT_FOUND");
  }
  if (order.userId !== userId && role !== "ADMIN") {
    throw new AppError("Akses invoice ditolak", 403, "FORBIDDEN");
  }
  return order;
}
