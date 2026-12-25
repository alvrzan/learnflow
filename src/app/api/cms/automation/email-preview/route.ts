import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { buildNewCourseEmailHtml } from "@/modules/automation/email-template";

export async function GET() {
  await requireApiRole(["ADMIN", "INSTRUCTOR"]);

  const course = await prisma.course.findFirst({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } } },
  });

  const html = buildNewCourseEmailHtml({
    title: course?.title || "Belajar Next.js dan Otomasi n8n",
    summary:
      course?.summary ||
      "Bangun aplikasi LMS modern bertema hangat dengan CMS, DOKU Sandbox, dan otomasi email n8n.",
    category: course?.category.name || "Web Engineering",
    level: course?.level || "BEGINNER",
    priceIdr: course?.priceIdr ?? 199000,
    durationLabel: course?.durationLabel || "4 jam",
    thumbnailUrl: course?.thumbnailUrl,
    courseUrl: `${env.appUrl}/courses/${course?.slug || ""}`,
    studentName: "Andi Pratama",
  });

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
