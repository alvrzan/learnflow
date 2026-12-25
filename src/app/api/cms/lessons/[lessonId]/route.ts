import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { deleteCmsLesson } from "@/modules/cms/service";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { lessonId } = await context.params;
    const result = await deleteCmsLesson(lessonId);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
