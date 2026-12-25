import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { authenticateUser, loginSchema } from "@/modules/auth/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = loginSchema.parse(body);
    const user = await authenticateUser(input);
    await setSessionCookie(user);
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    return handleApiError(error);
  }
}
