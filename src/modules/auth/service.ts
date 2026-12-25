import { z } from "zod";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/security";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
});

export async function authenticateUser(input: z.infer<typeof loginSchema>) {
  const email = input.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    throw new AppError("Email atau password salah", 401, "INVALID_CREDENTIALS");
  }
  if (!user.passwordHash) {
    throw new AppError(
      "Akun ini terdaftar via Google SSO. Silakan klik Masuk dengan Google.",
      401,
      "OAUTH_ONLY_ACCOUNT"
    );
  }
  if (!verifyPassword(input.password, user.passwordHash)) {
    throw new AppError("Email atau password salah", 401, "INVALID_CREDENTIALS");
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
    avatarUrl: user.avatarUrl,
  };
}

export async function registerStudent(input: z.infer<typeof registerSchema>) {
  const email = input.email.toLowerCase().trim();
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    throw new AppError("Email sudah terdaftar, silakan login", 409, "EMAIL_EXISTS");
  }
  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      passwordHash: hashPassword(input.password),
      authProvider: "LOCAL",
      role: "STUDENT",
      title: "Peserta Belajar",
      avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(input.name.trim())}`,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      avatarUrl: true,
    },
  });
  return user;
}

export async function upsertGoogleUser(profile: {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}) {
  const email = profile.email.toLowerCase().trim();

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ googleId: profile.sub }, { email }],
    },
  });

  if (existing) {
    return prisma.user.update({
      where: { id: existing.id },
      data: {
        googleId: profile.sub,
        name: existing.name || profile.name,
        avatarUrl: profile.picture || existing.avatarUrl,
        authProvider: existing.passwordHash ? existing.authProvider : "GOOGLE",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        title: true,
        avatarUrl: true,
      },
    });
  }

  return prisma.user.create({
    data: {
      name: profile.name || email.split("@")[0],
      email,
      googleId: profile.sub,
      authProvider: "GOOGLE",
      passwordHash: null,
      role: "STUDENT",
      title: "Google Learner",
      avatarUrl:
        profile.picture ||
        `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(profile.name || email)}`,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      avatarUrl: true,
    },
  });
}
