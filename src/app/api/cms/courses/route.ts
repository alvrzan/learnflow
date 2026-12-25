import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { createCourseSchema } from "@/modules/cms/schemas";
import { createCmsCourse, listCmsCourses } from "@/modules/cms/service";

export async function GET() {
  try {
    const user = await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const courses = await listCmsCourses(user.id, user.role);
    return NextResponse.json({ success: true, data: courses });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const body = await request.json();
    const input = createCourseSchema.parse(body);
    const course = await createCmsCourse(input, user.id);
    return NextResponse.json({ success: true, data: course }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
