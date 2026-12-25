import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { createLessonSchema } from "@/modules/cms/schemas";
import { createCmsLesson } from "@/modules/cms/service";

export async function POST(
  request: Request,
  context: { params: Promise<{ moduleId: string }> }
) {
  try {
    await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { moduleId } = await context.params;
    const body = await request.json();
    const input = createLessonSchema.parse(body);
    const created = await createCmsLesson(moduleId, input);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
