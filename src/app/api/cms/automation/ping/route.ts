import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { sendTestPing } from "@/modules/automation/service";

export async function POST() {
  try {
    const user = await requireApiRole(["ADMIN"]);
    const log = await sendTestPing(user.email);
    return NextResponse.json({ success: true, data: log });
  } catch (error) {
    return handleApiError(error);
  }
}
