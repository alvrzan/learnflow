import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { AppError, handleApiError } from "@/lib/errors";
import { handleInboundN8nAction } from "@/modules/automation/service";
import { processPaymentWebhook } from "@/modules/payments/service";

const inboundSchema = z.object({
  action: z.enum(["LOG_MESSAGE", "MARK_ORDER_EXPIRED", "RECONCILE_ORDER_PAID"]),
  orderCode: z.string().optional(),
  note: z.string().max(500).optional(),
});

function verifySharedSecret(incoming: string): boolean {
  if (!incoming) return false;
  const a = Buffer.from(incoming, "utf8");
  const b = Buffer.from(env.n8nWebhookSecret, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  try {
    const secret = request.headers.get("x-n8n-secret") || "";
    if (!verifySharedSecret(secret)) {
      throw new AppError("Header X-N8N-Secret tidak valid", 401, "INVALID_N8N_SECRET");
    }

    const body = await request.json();
    const input = inboundSchema.parse(body);

    if (input.action === "RECONCILE_ORDER_PAID" && input.orderCode) {
      const payload = {
        orderCode: input.orderCode,
        status: "PAID" as const,
        externalRef: `N8N-RECON-${Date.now()}`,
        paidAt: new Date().toISOString(),
      };
      const result = await processPaymentWebhook(
        JSON.stringify(payload),
        "n8n-shared-secret-verified",
        payload,
        { bypassSignatureForAdmin: true, eventType: "n8n.reconcile" }
      );
      return NextResponse.json({ success: true, data: result });
    }

    const result = await handleInboundN8nAction(input);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
