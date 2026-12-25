import Link from "next/link";
import { BookOpen, Clock, Users } from "lucide-react";
import { formatCurrency, getLevelLabel } from "@/lib/format";
import { convertFromIdr, type SupportedCurrency } from "@/modules/external-api/exchange-rate";
import { OpenBookKidSvg, SparkleStarSvg } from "./KindergartenIcons";

export interface CourseCardData {
  id: string;
  title: string;
  slug: string;
  summary: string;
  priceIdr: number;
  level: string;
  thumbnailUrl: string | null;
  durationLabel: string;
  category: { name: string; color: string };
  instructor: { name: string; avatarUrl: string | null };
  modules: Array<{ _count: { lessons: number } }>;
  _count: { enrollments: number };
}

export function CourseCard({
  course,
  currency = "IDR",
  rates,
}: {
  course: CourseCardData;
  currency?: SupportedCurrency;
  rates?: Record<SupportedCurrency, number>;
}) {
  const totalLessons = course.modules.reduce((acc, m) => acc + m._count.lessons, 0);
  const priceDisplay = rates
    ? formatCurrency(convertFromIdr(course.priceIdr, currency, rates), currency)
    : formatCurrency(course.priceIdr, "IDR");

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group shadow-warm flex flex-col overflow-hidden rounded-3xl border-2 border-amber-200/90 bg-white transition duration-200 hover:-translate-y-1 hover:border-amber-400"
    >
      <div className="relative h-44 w-full overflow-hidden bg-amber-100">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 via-yellow-200 to-orange-200">
            <OpenBookKidSvg className="h-20 w-20" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className="rounded-full border-2 border-white/80 px-3 py-0.5 text-[11px] font-extrabold text-white shadow-sm"
            style={{ backgroundColor: course.category.color }}
          >
            {course.category.name}
          </span>
        </div>
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-amber-950 shadow-sm">
          <SparkleStarSvg className="h-3.5 w-3.5" />
          {getLevelLabel(course.level)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display line-clamp-2 text-lg font-bold text-stone-900 transition group-hover:text-amber-700">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">
          {course.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold text-stone-500">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">
            <Clock className="h-3.5 w-3.5" />
            {course.durationLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">
            <BookOpen className="h-3.5 w-3.5" />
            {totalLessons} materi
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <Users className="h-3.5 w-3.5" />
            {course._count.enrollments}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t-2 border-dashed border-amber-100 pt-4">
          <div className="flex items-center gap-2">
            {course.instructor.avatarUrl ? (
              <img
                src={course.instructor.avatarUrl}
                alt={course.instructor.name}
                className="h-7 w-7 rounded-full border-2 border-amber-200 bg-amber-50"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-200 text-xs font-extrabold text-amber-900">
                {course.instructor.name.slice(0, 1)}
              </span>
            )}
            <span className="text-xs font-bold text-stone-700">
              {course.instructor.name}
            </span>
          </div>
          <span
            className={`font-display text-base font-bold ${
              course.priceIdr === 0 ? "text-emerald-600" : "text-amber-700"
            }`}
          >
            {priceDisplay}
          </span>
        </div>
      </div>
    </Link>
  );
}
