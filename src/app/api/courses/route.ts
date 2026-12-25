import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/errors";
import { listPublishedCourses } from "@/modules/catalog/service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const courses = await listPublishedCourses({
      q: searchParams.get("q") || undefined,
      category: searchParams.get("category") || undefined,
      level: searchParams.get("level") || undefined,
      sort: (searchParams.get("sort") as "newest" | "price_asc" | "price_desc" | "popular") || "newest",
    });
    return NextResponse.json({ success: true, data: courses });
  } catch (error) {
    return handleApiError(error);
  }
}
