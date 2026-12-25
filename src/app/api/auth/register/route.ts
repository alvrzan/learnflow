import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { registerSchema, registerStudent } from "@/modules/auth/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);
    const user = await registerStudent(input);
    await setSessionCookie(user);
    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
