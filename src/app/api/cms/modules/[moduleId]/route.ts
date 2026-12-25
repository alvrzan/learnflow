import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { deleteCmsModule } from "@/modules/cms/service";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ moduleId: string }> }
) {
  try {
    await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { moduleId } = await context.params;
    const result = await deleteCmsModule(moduleId);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
