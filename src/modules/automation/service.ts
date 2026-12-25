import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { dispatchAutomationEvent } from "./dispatcher";
import type { AutomationEventName } from "./events";

export async function listWebhookDeliveries(limit = 50) {
  return prisma.webhookDelivery.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getAutomationSummary() {
  const [total, delivered, failed, skipped] = await Promise.all([
    prisma.webhookDelivery.count(),
    prisma.webhookDelivery.count({ where: { status: "DELIVERED" } }),
    prisma.webhookDelivery.count({ where: { status: "FAILED" } }),
    prisma.webhookDelivery.count({ where: { status: "SKIPPED" } }),
  ]);

  const successRate = total > 0 ? Math.round((delivered / total) * 100) : 100;

  return {
    total,
    delivered,
    failed,
    skipped,
    successRate,
    n8nWebhookUrl: env.n8nWebhookUrl || null,
    n8nBroadcastWebhookUrl: env.n8nBroadcastWebhookUrl || null,
    configured: Boolean(env.n8nWebhookUrl),
  };
}

export async function retryWebhookDelivery(id: string) {
  const existing = await prisma.webhookDelivery.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Log webhook tidak ditemukan", 404, "NOT_FOUND");
  }

  let dataPayload: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(existing.payloadJson) as { data?: Record<string, unknown> };
    dataPayload = parsed.data ?? {};
  } catch {
    dataPayload = {};
  }

  return dispatchAutomationEvent(
    existing.eventName as AutomationEventName,
    dataPayload,
    existing.id
  );
}

export async function sendTestPing(triggeredByEmail: string) {
  return dispatchAutomationEvent("system.ping", {
    message: "Ping test dari LearnFlow CMS Automation Hub",
    triggeredBy: triggeredByEmail,
    appUrl: env.appUrl,
  });
}

export async function handleInboundN8nAction(payload: {
  action: "LOG_MESSAGE" | "MARK_ORDER_EXPIRED" | "RECONCILE_ORDER_PAID";
  orderCode?: string;
  note?: string;
}) {
  if (payload.action === "LOG_MESSAGE") {
    const log = await prisma.webhookDelivery.create({
      data: {
        eventName: "n8n.callback.note",
        targetUrl: `${env.appUrl}/api/webhooks/n8n`,
        status: "DELIVERED",
        httpStatus: 200,
        payloadJson: JSON.stringify(payload),
        responseSnippet: payload.note || "Inbound callback diterima dari n8n",
      },
    });
    return { handled: true, logId: log.id };
  }

  if (!payload.orderCode) {
    throw new AppError("orderCode wajib dikirim untuk aksi order", 400, "MISSING_ORDER_CODE");
  }

  const order = await prisma.order.findUnique({
    where: { orderCode: payload.orderCode },
  });
  if (!order) {
    throw new AppError("Order tidak ditemukan", 404, "ORDER_NOT_FOUND");
  }

  if (payload.action === "MARK_ORDER_EXPIRED" && order.status === "PENDING") {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "EXPIRED" },
    });
    await prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        provider: "n8n",
        eventType: "n8n.expire",
        status: "EXPIRED",
        payloadJson: JSON.stringify(payload),
      },
    });
    return { handled: true, orderCode: order.orderCode, status: "EXPIRED" };
  }

  return { handled: true, orderCode: order.orderCode, status: order.status };
}
