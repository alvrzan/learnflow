import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/errors";
import { getRecommendedBooks } from "@/modules/external-api/open-library";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") || "software architecture";
    const result = await getRecommendedBooks(q, 4);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
