import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { env, OAUTH_STATE_COOKIE_NAME } from "@/lib/env";
import { upsertGoogleUser } from "@/modules/auth/service";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const oauthError = request.nextUrl.searchParams.get("error");
  const storedState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;

  const failRedirect = (reason: string) => {
    const res = NextResponse.redirect(new URL(`/login?error=${reason}`, env.appUrl));
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  };

  if (oauthError) return failRedirect("google_cancelled");
  if (!code || !state || !storedState || state !== storedState) {
    return failRedirect("google_invalid_state");
  }

  let nextPath = "";
  try {
    const decoded = JSON.parse(
      Buffer.from(state, "base64url").toString("utf8")
    ) as { next?: string };
    if (decoded.next && decoded.next.startsWith("/")) {
      nextPath = decoded.next;
    }
  } catch {
    nextPath = "";
  }

  try {
    const redirectUri = `${env.appUrl}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!tokenRes.ok) {
      return failRedirect("google_token_error");
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return failRedirect("google_token_missing");
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      signal: AbortSignal.timeout(8000),
    });

    if (!profileRes.ok) {
      return failRedirect("google_profile_error");
    }

    const profile = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email) {
      return failRedirect("google_profile_incomplete");
    }

    const user = await upsertGoogleUser({
      sub: profile.sub,
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      picture: profile.picture,
    });

    await setSessionCookie(user);

    const target =
      nextPath ||
      (user.role === "ADMIN" || user.role === "INSTRUCTOR" ? "/cms" : "/dashboard");

    const response = NextResponse.redirect(new URL(target, env.appUrl));
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return response;
  } catch (err) {
    console.error("[Google OAuth Callback Error]", err);
    return failRedirect("google_server_error");
  }
}
