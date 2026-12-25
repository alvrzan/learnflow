import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export interface CatalogFilter {
  q?: string;
  category?: string;
  level?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
}

export async function getPublicStats() {
  const [courses, students, enrollments, categories] = await Promise.all([
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.enrollment.count(),
    prisma.category.count(),
  ]);
  return { courses, students, enrollments, categories };
}

export async function listCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          courses: { where: { status: "PUBLISHED" } },
        },
      },
    },
  });
}

export async function listPublishedCourses(filter: CatalogFilter = {}) {
  const where: Prisma.CourseWhereInput = { status: "PUBLISHED" };

  if (filter.q) {
    const q = filter.q.trim();
    where.OR = [
      { title: { contains: q } },
      { summary: { contains: q } },
      { description: { contains: q } },
    ];
  }

  if (filter.category && filter.category !== "all") {
    where.category = { slug: filter.category };
  }

  if (filter.level && filter.level !== "all") {
    where.level = filter.level;
  }

  let orderBy: Prisma.CourseOrderByWithRelationInput = { publishedAt: "desc" };
  if (filter.sort === "price_asc") orderBy = { priceIdr: "asc" };
  if (filter.sort === "price_desc") orderBy = { priceIdr: "desc" };
  if (filter.sort === "popular") orderBy = { enrollments: { _count: "desc" } };

  return prisma.course.findMany({
    where,
    orderBy,
    include: {
      category: { select: { id: true, name: true, slug: true, color: true } },
      instructor: { select: { id: true, name: true, title: true, avatarUrl: true } },
      modules: {
        select: {
          id: true,
          _count: { select: { lessons: true } },
        },
      },
      _count: { select: { enrollments: true } },
    },
  });
}

export async function getFeaturedCourses(limit = 3) {
  return prisma.course.findMany({
    where: { status: "PUBLISHED", featured: true },
    orderBy: { publishedAt: "desc" },
    take: limit,
    include: {
      category: { select: { id: true, name: true, slug: true, color: true } },
      instructor: { select: { id: true, name: true, title: true, avatarUrl: true } },
      modules: { select: { id: true, _count: { select: { lessons: true } } } },
      _count: { select: { enrollments: true } },
    },
  });
}

export async function getCourseBySlug(slug: string) {
  return prisma.course.findUnique({
    where: { slug },
    include: {
      category: true,
      instructor: {
        select: { id: true, name: true, title: true, bio: true, avatarUrl: true },
      },
      modules: {
        orderBy: { position: "asc" },
        include: {
          lessons: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              title: true,
              type: true,
              durationMinutes: true,
              position: true,
              isPreview: true,
              content: true,
              videoUrl: true,
            },
          },
        },
      },
      _count: { select: { enrollments: true } },
    },
  });
}
