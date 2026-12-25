import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { syncDokuOrderStatus } from "@/modules/payments/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const user = await requireApiUser();
    const { orderCode } = await context.params;
    const result = await syncDokuOrderStatus(orderCode, user.id, user.role);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
