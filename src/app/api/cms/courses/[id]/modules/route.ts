import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { createModuleSchema } from "@/modules/cms/schemas";
import { createCmsModule } from "@/modules/cms/service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiRole(["ADMIN", "INSTRUCTOR"]);
    const { id } = await context.params;
    const body = await request.json();
    const input = createModuleSchema.parse(body);
    const created = await createCmsModule(id, input);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
