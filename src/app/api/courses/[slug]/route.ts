import { NextResponse } from "next/server";
import { AppError, handleApiError } from "@/lib/errors";
import { getCourseBySlug } from "@/modules/catalog/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const course = await getCourseBySlug(slug);
    if (!course || course.status !== "PUBLISHED") {
      throw new AppError("Kelas tidak ditemukan", 404, "COURSE_NOT_FOUND");
    }
    return NextResponse.json({ success: true, data: course });
  } catch (error) {
    return handleApiError(error);
  }
}
