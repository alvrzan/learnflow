import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { processPaymentWebhook } from "@/modules/payments/service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    await requireApiRole(["ADMIN"]);
    const { orderCode } = await context.params;
    const payload = {
      orderCode,
      status: "PAID" as const,
      externalRef: `ADMIN-RECON-${Date.now()}`,
      paidAt: new Date().toISOString(),
    };
    const result = await processPaymentWebhook(
      JSON.stringify(payload),
      "admin-manual-reconcile",
      payload,
      { bypassSignatureForAdmin: true, eventType: "manual.reconcile" }
    );
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
