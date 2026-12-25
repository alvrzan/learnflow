import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { generateCode } from "@/lib/security";
import { dispatchAutomationEvent } from "@/modules/automation/dispatcher";

export async function ensureEnrollment(params: {
  userId: string;
  courseId: string;
  orderId?: string;
}) {
  const existing = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: params.userId,
        courseId: params.courseId,
      },
    },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, slug: true } },
    },
  });

  if (existing) {
    return { enrollment: existing, created: false };
  }

  const enrollment = await prisma.enrollment.create({
    data: {
      userId: params.userId,
      courseId: params.courseId,
      orderId: params.orderId,
      status: "ACTIVE",
      progressPercent: 0,
    },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, slug: true } },
    },
  });

  await dispatchAutomationEvent("enrollment.created", {
    enrollmentId: enrollment.id,
    courseTitle: enrollment.course.title,
    courseSlug: enrollment.course.slug,
    studentName: enrollment.user.name,
    studentEmail: enrollment.user.email,
  });

  return { enrollment, created: true };
}

export async function getStudentDashboardData(userId: string) {
  const [enrollments, orders, certificates] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include: {
        course: {
          include: {
            category: { select: { name: true, color: true } },
            instructor: { select: { name: true } },
            modules: { select: { _count: { select: { lessons: true } } } },
          },
        },
      },
    }),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        course: { select: { title: true, slug: true } },
      },
    }),
    prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: "desc" },
      include: {
        course: { select: { title: true, slug: true } },
      },
    }),
  ]);

  return { enrollments, orders, certificates };
}

export async function getLearningWorkspace(userId: string, courseSlug: string) {
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      category: true,
      instructor: { select: { name: true, title: true, avatarUrl: true } },
      modules: {
        orderBy: { position: "asc" },
        include: {
          lessons: {
            orderBy: { position: "asc" },
          },
        },
      },
    },
  });

  if (!course) {
    throw new AppError("Kelas tidak ditemukan", 404, "COURSE_NOT_FOUND");
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: { userId, courseId: course.id },
    },
  });

  if (!enrollment) {
    throw new AppError("Anda belum terdaftar di kelas ini", 403, "NOT_ENROLLED");
  }

  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const completedRows = await prisma.lessonProgress.findMany({
    where: {
      userId,
      lessonId: { in: lessonIds },
    },
    select: { lessonId: true },
  });
  const certificate = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
  });

  return {
    course,
    enrollment,
    completedLessonIds: completedRows.map((r) => r.lessonId),
    certificate,
  };
}

export async function toggleLessonProgress(params: {
  userId: string;
  courseId: string;
  lessonId: string;
  completed: boolean;
}) {
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: params.userId,
        courseId: params.courseId,
      },
    },
    include: {
      user: { select: { name: true, email: true } },
      course: {
        include: {
          modules: {
            include: {
              lessons: { select: { id: true } },
            },
          },
        },
      },
    },
  });

  if (!enrollment) {
    throw new AppError("Anda belum terdaftar di kelas ini", 403, "NOT_ENROLLED");
  }

  const allLessonIds = enrollment.course.modules.flatMap((m) =>
    m.lessons.map((l) => l.id)
  );
  if (!allLessonIds.includes(params.lessonId)) {
    throw new AppError("Materi tidak ditemukan pada kelas ini", 404, "LESSON_NOT_FOUND");
  }

  if (params.completed) {
    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: params.userId,
          lessonId: params.lessonId,
        },
      },
      update: {},
      create: {
        userId: params.userId,
        lessonId: params.lessonId,
      },
    });
  } else {
    await prisma.lessonProgress.deleteMany({
      where: {
        userId: params.userId,
        lessonId: params.lessonId,
      },
    });
  }

  const completedCount = await prisma.lessonProgress.count({
    where: {
      userId: params.userId,
      lessonId: { in: allLessonIds },
    },
  });

  const progressPercent =
    allLessonIds.length > 0
      ? Math.round((completedCount / allLessonIds.length) * 100)
      : 100;
  const isCompleted = progressPercent >= 100;

  const updatedEnrollment = await prisma.enrollment.update({
    where: { id: enrollment.id },
    data: {
      progressPercent,
      status: isCompleted ? "COMPLETED" : "ACTIVE",
      completedAt: isCompleted ? enrollment.completedAt ?? new Date() : null,
    },
  });

  let certificate = await prisma.certificate.findUnique({
    where: {
      userId_courseId: {
        userId: params.userId,
        courseId: params.courseId,
      },
    },
  });

  if (isCompleted && !certificate) {
    certificate = await prisma.certificate.create({
      data: {
        certificateCode: generateCode("CERT"),
        userId: params.userId,
        courseId: params.courseId,
      },
    });

    await dispatchAutomationEvent("certificate.issued", {
      certificateCode: certificate.certificateCode,
      courseTitle: enrollment.course.title,
      studentName: enrollment.user.name,
      studentEmail: enrollment.user.email,
      issuedAt: certificate.issuedAt.toISOString(),
    });
  }

  return {
    enrollment: updatedEnrollment,
    completedCount,
    totalLessons: allLessonIds.length,
    certificate,
  };
}
