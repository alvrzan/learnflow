import crypto from "crypto";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import type {
  CreateChargeInput,
  CreateChargeResult,
  PaymentGatewayProvider,
} from "../types";

export interface DokuHeadersInput {
  requestId: string;
  timestamp: string;
  requestTarget: string;
  rawBody?: string;
}

export function computeDokuDigest(rawBody: string): string {
  return crypto.createHash("sha256").update(rawBody, "utf8").digest("base64");
}

export function computeDokuSignature(params: DokuHeadersInput): string {
  const lines = [
    `Client-Id:${env.dokuClientId}`,
    `Request-Id:${params.requestId}`,
    `Request-Timestamp:${params.timestamp}`,
    `Request-Target:${params.requestTarget}`,
  ];
  if (typeof params.rawBody === "string") {
    lines.push(`Digest:${computeDokuDigest(params.rawBody)}`);
  }
  const stringToSign = lines.join("\n");
  const hmac = crypto
    .createHmac("sha256", env.dokuSecretKey)
    .update(stringToSign, "utf8")
    .digest("base64");
  return `HMACSHA256=${hmac}`;
}

export function verifyDokuNotificationSignature(params: {
  clientId: string;
  requestId: string;
  timestamp: string;
  requestTarget: string;
  rawBody: string;
  signature: string;
}): boolean {
  if (!env.dokuSecretKey || !params.signature || !params.requestId || !params.timestamp) {
    return false;
  }
  const lines = [
    `Client-Id:${params.clientId || env.dokuClientId}`,
    `Request-Id:${params.requestId}`,
    `Request-Timestamp:${params.timestamp}`,
    `Request-Target:${params.requestTarget}`,
    `Digest:${computeDokuDigest(params.rawBody)}`,
  ];
  const expected = `HMACSHA256=${crypto
    .createHmac("sha256", env.dokuSecretKey)
    .update(lines.join("\n"), "utf8")
    .digest("base64")}`;

  const a = Buffer.from(params.signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getDokuBaseUrl(): string {
  return env.dokuIsProduction
    ? "https://api.doku.com"
    : "https://api-sandbox.doku.com";
}

function getIsoTimestamp(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

/**
 * DOKU Checkout hanya mengizinkan karakter:
 * a-z A-Z 0-9 . - / + , = _ : ' @ % ( ) dan spasi
 */
export function sanitizeDokuText(
  value: string,
  maxLength = 60,
  fallback = "LearnFlow"
): string {
  const cleaned = value
    .replace(/&/g, " dan ")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9.\-/+,=_:'@%() ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength)
    .trim();

  return cleaned || fallback;
}

export function sanitizeDokuInvoice(value: string): string {
  return value.replace(/[^a-zA-Z0-9\-_]/g, "-").slice(0, 64);
}

/**
 * Adapter resmi untuk DOKU Checkout (Jokul) Sandbox API.
 * Endpoint: POST /checkout/v1/payment
 * Status API: GET /orders/v1/status/{invoice_number}
 */
export class DokuSandboxAdapter implements PaymentGatewayProvider {
  readonly name = "doku" as const;

  async createCharge(input: CreateChargeInput): Promise<CreateChargeResult> {
    if (!env.dokuClientId || !env.dokuSecretKey) {
      throw new AppError(
        "DOKU_CLIENT_ID atau DOKU_SECRET_KEY belum dikonfigurasi pada .env",
        503,
        "DOKU_NOT_CONFIGURED"
      );
    }

    const requestTarget = "/checkout/v1/payment";
    const requestId = crypto.randomUUID();
    const timestamp = getIsoTimestamp();

    const invoiceNumber = sanitizeDokuInvoice(input.orderCode);
    const bodyObject = {
      order: {
        amount: input.amountIdr,
        invoice_number: invoiceNumber,
        currency: "IDR",
        callback_url: `${env.appUrl}/checkout/${invoiceNumber}`,
        line_items: [
          {
            name: sanitizeDokuText(input.courseTitle, 60, "Kelas LearnFlow"),
            price: input.amountIdr,
            quantity: 1,
          },
        ],
      },
      payment: {
        payment_due_date: 60, // 60 menit
      },
      customer: {
        name: sanitizeDokuText(input.customerName, 60, "Siswa LearnFlow"),
        email: input.customerEmail.trim(),
      },
    };

    const rawBody = JSON.stringify(bodyObject);
    const digest = computeDokuDigest(rawBody);
    const signature = computeDokuSignature({
      requestId,
      timestamp,
      requestTarget,
      rawBody,
    });

    const res = await fetch(`${getDokuBaseUrl()}${requestTarget}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Client-Id": env.dokuClientId,
        "Request-Id": requestId,
        "Request-Timestamp": timestamp,
        Digest: digest,
        Signature: signature,
      },
      body: rawBody,
      signal: AbortSignal.timeout(10000),
    });

    const data = (await res.json().catch(() => ({}))) as {
      response?: {
        payment?: {
          url?: string;
          token_id?: string;
          expired_date?: string;
        };
      };
      payment?: {
        url?: string;
        token_id?: string;
        expired_date?: string;
      };
      error?: { message?: string };
      message?: string[];
    };

    const paymentObj = data.response?.payment || data.payment;
    if (!res.ok || !paymentObj?.url) {
      const msg =
        data.error?.message ||
        (Array.isArray(data.message) ? data.message.join(", ") : undefined) ||
        `DOKU Sandbox merespons HTTP ${res.status}`;
      console.error("[DOKU Checkout Error]", { status: res.status, invoiceNumber, data });
      const statusCode = res.status >= 400 && res.status < 500 ? 400 : 502;
      throw new AppError(msg, statusCode, "DOKU_ERROR");
    }

    return {
      provider: "doku",
      externalRef: paymentObj.token_id || input.orderCode,
      checkoutUrl: paymentObj.url,
      rawPayload: data as Record<string, unknown>,
    };
  }

  async checkOrderStatus(invoiceNumber: string): Promise<{
    raw: Record<string, unknown>;
    mappedStatus: "PENDING" | "PAID" | "FAILED" | "EXPIRED";
    paymentMethod?: string;
  }> {
    if (!env.dokuClientId || !env.dokuSecretKey) {
      throw new AppError("DOKU credential belum lengkap", 503, "DOKU_NOT_CONFIGURED");
    }

    const requestTarget = `/orders/v1/status/${encodeURIComponent(invoiceNumber)}`;
    const requestId = crypto.randomUUID();
    const timestamp = getIsoTimestamp();
    const signature = computeDokuSignature({
      requestId,
      timestamp,
      requestTarget,
    });

    const res = await fetch(`${getDokuBaseUrl()}${requestTarget}`, {
      method: "GET",
      headers: {
        "Client-Id": env.dokuClientId,
        "Request-Id": requestId,
        "Request-Timestamp": timestamp,
        Signature: signature,
      },
      signal: AbortSignal.timeout(8000),
    });

    const raw = (await res.json().catch(() => ({}))) as Record<string, unknown> & {
      transaction?: { status?: string };
      service?: { id?: string };
    };

    const txStatus = (raw.transaction?.status || "").toUpperCase();
    let mappedStatus: "PENDING" | "PAID" | "FAILED" | "EXPIRED" = "PENDING";
    if (txStatus === "SUCCESS" || txStatus === "PAID") mappedStatus = "PAID";
    else if (txStatus === "FAILED") mappedStatus = "FAILED";
    else if (txStatus === "EXPIRED") mappedStatus = "EXPIRED";

    return {
      raw,
      mappedStatus,
      paymentMethod: raw.service?.id,
    };
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    // Signature DOKU diverifikasi dengan verifyDokuNotificationSignature di webhook handler
    // Fallback HMAC sederhana untuk internal simulator jika diperlukan
    if (!signature) return false;
    const expected = crypto
      .createHmac("sha256", env.paymentWebhookSecret)
      .update(rawBody)
      .digest("hex");
    const a = Buffer.from(signature, "utf8");
    const b = Buffer.from(expected, "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  signMockWebhook(rawBody: string): string {
    return crypto
      .createHmac("sha256", env.paymentWebhookSecret)
      .update(rawBody)
      .digest("hex");
  }
}
