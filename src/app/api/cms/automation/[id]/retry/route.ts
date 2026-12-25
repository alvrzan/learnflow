import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { retryWebhookDelivery } from "@/modules/automation/service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiRole(["ADMIN"]);
    const { id } = await context.params;
    const log = await retryWebhookDelivery(id);
    return NextResponse.json({ success: true, data: log });
  } catch (error) {
    return handleApiError(error);
  }
}
