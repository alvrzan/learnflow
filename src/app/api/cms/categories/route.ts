import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { listCategoriesWithCounts } from "@/modules/catalog/service";
import { createCategorySchema } from "@/modules/cms/schemas";
import { createCmsCategory } from "@/modules/cms/service";

export async function GET() {
  try {
    const categories = await listCategoriesWithCounts();
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiRole(["ADMIN"]);
    const body = await request.json();
    const input = createCategorySchema.parse(body);
    const created = await createCmsCategory(input);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
