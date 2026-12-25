import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { toggleLessonProgress } from "@/modules/enrollments/service";

const progressSchema = z.object({
  lessonId: z.string().min(1),
  completed: z.boolean(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ courseId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { courseId } = await context.params;
    const body = await request.json();
    const input = progressSchema.parse(body);
    const result = await toggleLessonProgress({
      userId: user.id,
      courseId,
      lessonId: input.lessonId,
      completed: input.completed,
    });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
