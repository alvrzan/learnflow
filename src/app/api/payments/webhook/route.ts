import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, handleApiError } from "@/lib/errors";
import { verifyDokuNotificationSignature } from "@/modules/payments/providers/doku-adapter";
import { processPaymentWebhook } from "@/modules/payments/service";

const internalWebhookSchema = z.object({
  orderCode: z.string().min(1),
  status: z.enum(["PAID", "FAILED", "EXPIRED"]),
  externalRef: z.string().min(1),
  paymentMethod: z.string().optional(),
  paidAt: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const dokuClientId = request.headers.get("client-id");
    const dokuRequestId = request.headers.get("request-id");
    const dokuTimestamp = request.headers.get("request-timestamp");
    const dokuSignature = request.headers.get("signature");

    // 1. Jika notifikasi berasal dari DOKU Checkout Sandbox / Production
    if (dokuClientId && dokuRequestId && dokuTimestamp && dokuSignature) {
      const valid = verifyDokuNotificationSignature({
        clientId: dokuClientId,
        requestId: dokuRequestId,
        timestamp: dokuTimestamp,
        requestTarget: "/api/payments/webhook",
        rawBody,
        signature: dokuSignature,
      });

      if (!valid) {
        throw new AppError("DOKU notification signature tidak valid", 401, "INVALID_SIGNATURE");
      }

      const json = JSON.parse(rawBody) as {
        order?: { invoice_number?: string };
        transaction?: { status?: string; date?: string };
        service?: { id?: string };
      };
      const orderCode = json.order?.invoice_number;
      if (!orderCode) {
        throw new AppError("invoice_number tidak ditemukan", 400, "INVALID_PAYLOAD");
      }

      const txStatus = (json.transaction?.status || "").toUpperCase();
      const status =
        txStatus === "SUCCESS" || txStatus === "PAID"
          ? "PAID"
          : txStatus === "EXPIRED"
          ? "EXPIRED"
          : "FAILED";

      const result = await processPaymentWebhook(
        rawBody,
        dokuSignature,
        {
          orderCode,
          status,
          externalRef: dokuRequestId,
          paymentMethod: json.service?.id || "DOKU_CHECKOUT",
          paidAt: json.transaction?.date,
        },
        { bypassSignatureForAdmin: true, eventType: `doku.webhook.${status.toLowerCase()}` }
      );
      return NextResponse.json({ success: true, data: result });
    }

    // 2. Fallback untuk webhook simulator internal (X-Payment-Signature)
    const signature = request.headers.get("x-payment-signature") || "";
    const parsed = internalWebhookSchema.parse(JSON.parse(rawBody));
    const result = await processPaymentWebhook(rawBody, signature, parsed);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
