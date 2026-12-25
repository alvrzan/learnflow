import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { slugify } from "@/lib/format";
import { dispatchAutomationEvent } from "@/modules/automation/dispatcher";
import {
  buildNewCourseEmailHtml,
  buildNewCourseEmailSubject,
  buildNewCourseEmailText,
} from "@/modules/automation/email-template";
import type { z } from "zod";
import type {
  createCategorySchema,
  createCourseSchema,
  createLessonSchema,
  createModuleSchema,
  updateCourseSchema,
} from "./schemas";

export async function getCmsOverview() {
  const [
    totalCourses,
    publishedCourses,
    totalStudents,
    totalEnrollments,
    paidOrders,
    pendingOrders,
    webhookStats,
    recentOrders,
    recentWebhooks,
  ] = await Promise.all([
    prisma.course.count(),
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.enrollment.count(),
    prisma.order.findMany({
      where: { status: "PAID" },
      select: { amountIdr: true },
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.webhookDelivery.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
    }),
    prisma.webhookDelivery.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const totalRevenueIdr = paidOrders.reduce((acc, o) => acc + o.amountIdr, 0);
  const totalHooks = webhookStats.reduce((sum, g) => sum + g._count._all, 0);
  const deliveredHooks =
    webhookStats.find((g) => g.status === "DELIVERED")?._count._all ?? 0;

  return {
    kpis: {
      totalRevenueIdr,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: pendingOrders,
      totalCourses,
      publishedCourses,
      totalStudents,
      totalEnrollments,
      webhookSuccessRate:
        totalHooks > 0 ? Math.round((deliveredHooks / totalHooks) * 100) : 100,
    },
    recentOrders,
    recentWebhooks,
  };
}

export async function listCmsCourses(userId: string, role: string) {
  return prisma.course.findMany({
    where: role === "ADMIN" ? undefined : { instructorId: userId },
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { name: true, color: true } },
      instructor: { select: { name: true } },
      modules: { select: { _count: { select: { lessons: true } } } },
      _count: { select: { enrollments: true, orders: true } },
    },
  });
}

export async function getCmsCourseById(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      category: true,
      modules: {
        orderBy: { position: "asc" },
        include: {
          lessons: { orderBy: { position: "asc" } },
        },
      },
    },
  });
  if (!course) {
    throw new AppError("Kelas tidak ditemukan", 404, "COURSE_NOT_FOUND");
  }
  return course;
}

async function emitCoursePublishedBroadcast(course: {
  id: string;
  title: string;
  slug: string;
  summary: string;
  level: string;
  priceIdr: number;
  durationLabel: string;
  thumbnailUrl: string | null;
  category: { name: string };
}) {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: { name: true, email: true },
  });

  const courseUrl = `${env.appUrl}/courses/${course.slug}`;
  const emailData = {
    title: course.title,
    summary: course.summary,
    category: course.category.name,
    level: course.level,
    priceIdr: course.priceIdr,
    durationLabel: course.durationLabel,
    thumbnailUrl: course.thumbnailUrl,
    courseUrl,
  };

  await dispatchAutomationEvent("course.published", {
    courseId: course.id,
    title: course.title,
    slug: course.slug,
    category: course.category.name,
    priceIdr: course.priceIdr,
    courseUrl,
    targetRole: "STUDENT",
    recipientCount: students.length,
    recipients: students,
    recipientEmails: students.map((s) => s.email).join(","),
    emailSubject: buildNewCourseEmailSubject(course.title),
    emailHtml: buildNewCourseEmailHtml(emailData),
    emailText: buildNewCourseEmailText(emailData),
  });
}

export async function createCmsCourse(
  input: z.infer<typeof createCourseSchema>,
  instructorId: string
) {
  const baseSlug = slugify(input.slug || input.title);
  const existing = await prisma.course.findUnique({ where: { slug: baseSlug } });
  const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const course = await prisma.course.create({
    data: {
      title: input.title,
      slug: finalSlug,
      summary: input.summary,
      description: input.description,
      priceIdr: input.priceIdr,
      level: input.level,
      status: input.status,
      categoryId: input.categoryId,
      instructorId,
      thumbnailUrl: input.thumbnailUrl || null,
      topicKeyword: input.topicKeyword || input.title,
      durationLabel: input.durationLabel || "1 jam",
      featured: Boolean(input.featured),
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
    },
    include: { category: true },
  });

  if (course.status === "PUBLISHED") {
    await emitCoursePublishedBroadcast(course);
  }

  return course;
}

export async function updateCmsCourse(
  id: string,
  input: z.infer<typeof updateCourseSchema>,
  actor: { id: string; role: string }
) {
  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Kelas tidak ditemukan", 404, "COURSE_NOT_FOUND");
  }
  if (actor.role !== "ADMIN" && existing.instructorId !== actor.id) {
    throw new AppError("Anda hanya dapat mengedit kelas milik sendiri", 403, "FORBIDDEN");
  }

  const nextStatus = input.status ?? existing.status;
  const becamePublished =
    existing.status !== "PUBLISHED" && nextStatus === "PUBLISHED";

  const course = await prisma.course.update({
    where: { id },
    data: {
      title: input.title,
      summary: input.summary,
      description: input.description,
      priceIdr: input.priceIdr,
      level: input.level,
      status: nextStatus,
      categoryId: input.categoryId,
      thumbnailUrl:
        input.thumbnailUrl === "" ? null : input.thumbnailUrl ?? undefined,
      topicKeyword: input.topicKeyword,
      durationLabel: input.durationLabel,
      featured: input.featured,
      publishedAt: becamePublished ? new Date() : existing.publishedAt,
    },
    include: { category: true },
  });

  if (becamePublished) {
    await emitCoursePublishedBroadcast(course);
  }

  return course;
}

export async function deleteCmsCourse(id: string, actor: { id: string; role: string }) {
  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Kelas tidak ditemukan", 404, "COURSE_NOT_FOUND");
  }
  if (actor.role !== "ADMIN" && existing.instructorId !== actor.id) {
    throw new AppError("Anda hanya dapat menghapus kelas milik sendiri", 403, "FORBIDDEN");
  }
  await prisma.course.delete({ where: { id } });
  return { deleted: true };
}

export async function createCmsCategory(input: z.infer<typeof createCategorySchema>) {
  const slug = slugify(input.name);
  const exists = await prisma.category.findFirst({
    where: { OR: [{ name: input.name }, { slug }] },
  });
  if (exists) {
    throw new AppError("Kategori sudah ada", 409, "CATEGORY_EXISTS");
  }
  return prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
      color: input.color,
    },
  });
}

export async function deleteCmsCategory(id: string) {
  const count = await prisma.course.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new AppError(
      "Kategori masih dipakai oleh kelas. Pindahkan kelas terlebih dahulu.",
      409,
      "CATEGORY_IN_USE"
    );
  }
  await prisma.category.delete({ where: { id } });
  return { deleted: true };
}

export async function createCmsModule(
  courseId: string,
  input: z.infer<typeof createModuleSchema>
) {
  const count = await prisma.module.count({ where: { courseId } });
  return prisma.module.create({
    data: {
      courseId,
      title: input.title,
      position: input.position ?? count + 1,
    },
  });
}

export async function deleteCmsModule(moduleId: string) {
  await prisma.module.delete({ where: { id: moduleId } });
  return { deleted: true };
}

export async function createCmsLesson(
  moduleId: string,
  input: z.infer<typeof createLessonSchema>
) {
  const count = await prisma.lesson.count({ where: { moduleId } });
  return prisma.lesson.create({
    data: {
      moduleId,
      title: input.title,
      type: input.type,
      content: input.content,
      videoUrl: input.videoUrl || null,
      durationMinutes: input.durationMinutes,
      isPreview: Boolean(input.isPreview),
      position: input.position ?? count + 1,
    },
  });
}

export async function deleteCmsLesson(lessonId: string) {
  await prisma.lesson.delete({ where: { id: lessonId } });
  return { deleted: true };
}

export async function listCmsOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, slug: true } },
      transactions: { orderBy: { createdAt: "desc" }, take: 3 },
    },
  });
}
