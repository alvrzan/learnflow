import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { env, OAUTH_STATE_COOKIE_NAME } from "@/lib/env";

export async function GET(request: NextRequest) {
  const nextUrl = request.nextUrl.searchParams.get("next") || "";
  const mode = request.nextUrl.searchParams.get("mode") || "login";

  if (!env.googleClientId || !env.googleClientSecret) {
    const fallbackPath = mode === "register" ? "/register" : "/login";
    return NextResponse.redirect(
      new URL(`${fallbackPath}?error=google_not_configured`, env.appUrl)
    );
  }

  const statePayload = JSON.stringify({
    nonce: crypto.randomBytes(16).toString("hex"),
    next: nextUrl.startsWith("/") ? nextUrl : "",
  });
  const state = Buffer.from(statePayload, "utf8").toString("base64url");

  const redirectUri = `${env.appUrl}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state,
  });

  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" && env.appUrl.startsWith("https://"),
    path: "/",
    maxAge: 60 * 10, // 10 menit
  });

  return response;
}
