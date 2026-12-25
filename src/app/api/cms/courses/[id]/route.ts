import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { updateCourseSchema } from "@/modules/cms/schemas";
import {
  deleteCmsCourse,
  getCmsCourseById,
  updateCmsCourse,
} from "@/modules/cms/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { id } = await context.params;
    const course = await getCmsCourseById(id);
    return NextResponse.json({ success: true, data: course });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { id } = await context.params;
    const body = await request.json();
    const input = updateCourseSchema.parse(body);
    const course = await updateCmsCourse(id, input, user);
    return NextResponse.json({ success: true, data: course });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { id } = await context.params;
    const result = await deleteCmsCourse(id, user);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
