import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from "./env";
import { AppError } from "./errors";
import { SessionPayload, signSessionToken, verifySessionToken } from "./security";

export type UserRole = "ADMIN" | "INSTRUCTOR" | "STUDENT";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string | null;
  avatarUrl: string | null;
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      avatarUrl: true,
    },
  });

  if (!user) return null;
  return {
    ...user,
    role: user.role as UserRole,
  };
}

export async function setSessionCookie(user: {
  id: string;
  email: string;
  name: string;
  role: string;
}) {
  const token = signSessionToken(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
    },
    SESSION_MAX_AGE_SECONDS
  );
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" &&
      (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://"),
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireApiUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AppError("Silakan login terlebih dahulu", 401, "UNAUTHORIZED");
  }
  return user;
}

export async function requireApiRole(allowedRoles: UserRole[]): Promise<CurrentUser> {
  const user = await requireApiUser();
  if (!allowedRoles.includes(user.role)) {
    throw new AppError("Anda tidak memiliki akses untuk fitur ini", 403, "FORBIDDEN");
  }
  return user;
}

export async function requirePageUser(redirectTo = "/login"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(redirectTo);
  return user;
}

export async function requirePageRole(
  allowedRoles: UserRole[],
  redirectTo = "/dashboard"
): Promise<CurrentUser> {
  const user = await requirePageUser("/login");
  if (!allowedRoles.includes(user.role)) redirect(redirectTo);
  return user;
}
