import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  PlayCircle,
  Users,
} from "lucide-react";
import { EnrollButton } from "@/components/EnrollButton";
import { Footer } from "@/components/Footer";
import { OpenBookKidSvg, SparkleStarSvg } from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatIdr, getLevelLabel } from "@/lib/format";
import { getCourseBySlug } from "@/modules/catalog/service";
import {
  convertFromIdr,
  getExchangeRates,
} from "@/modules/external-api/exchange-rate";
import { getRecommendedBooks } from "@/modules/external-api/open-library";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, user, fx] = await Promise.all([
    getCourseBySlug(slug),
    getCurrentUser(),
    getExchangeRates(),
  ]);

  if (!course || (course.status !== "PUBLISHED" && user?.role !== "ADMIN")) {
    notFound();
  }

  const [booksResult, enrollment] = await Promise.all([
    getRecommendedBooks(course.topicKeyword || course.title, 4),
    user
      ? prisma.enrollment.findUnique({
          where: { userId_courseId: { userId: user.id, courseId: course.id } },
        })
      : Promise.resolve(null),
  ]);

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const priceUsd = formatCurrency(
    convertFromIdr(course.priceIdr, "USD", fx.rates),
    "USD"
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Katalog
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="shadow-warm overflow-hidden rounded-3xl border-2 border-amber-200 bg-white">
              {course.thumbnailUrl && (
                <div className="h-64 w-full overflow-hidden bg-amber-100 sm:h-72">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-3 py-0.5 text-xs font-extrabold text-white"
                    style={{ backgroundColor: course.category.color }}
                  >
                    {course.category.name}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-3 py-0.5 text-xs font-extrabold text-amber-950">
                    <SparkleStarSvg className="h-3.5 w-3.5" />
                    {getLevelLabel(course.level)}
                  </span>
                  {course.status !== "PUBLISHED" && (
                    <span className="rounded-full bg-rose-100 px-3 py-0.5 text-xs font-extrabold text-rose-800">
                      {course.status}
                    </span>
                  )}
                </div>

                <h1 className="font-display mt-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                  {course.title}
                </h1>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-stone-600 sm:text-base">
                  {course.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4 border-t-2 border-dashed border-amber-100 pt-5 text-xs font-bold text-stone-600">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-amber-900">
                    <Clock className="h-4 w-4 text-amber-600" />
                    {course.durationLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-sky-800">
                    <BookOpen className="h-4 w-4 text-sky-600" />
                    {course.modules.length} modul · {totalLessons} materi
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-800">
                    <Users className="h-4 w-4 text-emerald-600" />
                    {course._count.enrollments} teman belajar
                  </span>
                </div>
              </div>
            </div>

            {/* Syllabus */}
            <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-stone-900">
                Kurikulum &amp; Daftar Materi
              </h2>
              <div className="mt-5 space-y-4">
                {course.modules.length === 0 ? (
                  <p className="text-sm font-semibold text-stone-500">
                    Belum ada modul pada kelas ini.
                  </p>
                ) : (
                  course.modules.map((mod, idx) => (
                    <div
                      key={mod.id}
                      className="overflow-hidden rounded-2xl border-2 border-amber-100"
                    >
                      <div className="flex items-center justify-between bg-amber-50 px-4 py-3">
                        <h3 className="font-display text-sm font-bold text-stone-900">
                          Modul {idx + 1}: {mod.title}
                        </h3>
                        <span className="text-xs font-bold text-amber-800">
                          {mod.lessons.length} materi
                        </span>
                      </div>
                      <ul className="divide-y divide-amber-50">
                        {mod.lessons.map((lesson) => (
                          <li
                            key={lesson.id}
                            className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                          >
                            <div className="flex items-center gap-2.5">
                              {lesson.type === "VIDEO" ? (
                                <PlayCircle className="h-4 w-4 shrink-0 text-amber-600" />
                              ) : (
                                <FileText className="h-4 w-4 shrink-0 text-sky-500" />
                              )}
                              <span className="font-semibold text-stone-800">
                                {lesson.title}
                              </span>
                              {lesson.isPreview && (
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                                  PREVIEW
                                </span>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-stone-500">
                              <span>{lesson.durationMinutes} mnt</span>
                              {!lesson.isPreview && !enrollment && (
                                <Lock className="h-3.5 w-3.5 text-stone-400" />
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Open Library Books */}
            <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <OpenBookKidSvg className="h-10 w-10" />
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600">
                      External API · Open Library
                    </span>
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      Referensi Buku Pendamping
                    </h2>
                  </div>
                </div>
                <span
                  className={`rounded-full border-2 px-2.5 py-0.5 text-[10px] font-extrabold ${
                    booksResult.source === "FALLBACK"
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {booksResult.source}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {booksResult.books.map((book) => (
                  <a
                    key={book.title}
                    href={book.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-3 rounded-2xl border-2 border-amber-100 bg-amber-50/40 p-3.5 transition hover:border-amber-300 hover:bg-white"
                  >
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="h-16 w-12 shrink-0 rounded-lg object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                        <BookOpen className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-xs font-extrabold text-stone-900 group-hover:text-amber-700">
                        {book.title}
                      </h3>
                      <p className="mt-1 truncate text-[11px] font-semibold text-stone-500">
                        {book.author}
                        {book.year ? ` · ${book.year}` : ""}
                      </p>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-extrabold text-sky-600">
                        Buka di Open Library
                        <ExternalLink className="h-3 w-3" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              <div className="shadow-warm rounded-3xl border-2 border-amber-300 bg-white p-6">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                  Biaya Kelas
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-stone-900">
                    {formatIdr(course.priceIdr)}
                  </span>
                </div>
                {course.priceIdr > 0 && (
                  <p className="mt-1 text-xs font-semibold text-stone-500">
                    ≈ {priceUsd} (Frankfurter FX API · {fx.source})
                  </p>
                )}

                <div className="mt-5">
                  <EnrollButton
                    courseId={course.id}
                    courseSlug={course.slug}
                    priceIdr={course.priceIdr}
                    isAuthenticated={Boolean(user)}
                    isEnrolled={Boolean(enrollment)}
                  />
                </div>

                <ul className="mt-6 space-y-2.5 border-t-2 border-dashed border-amber-100 pt-5 text-xs font-bold text-stone-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Akses materi selamanya + progress tracker
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Sertifikat digital otomatis (trigger n8n)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Transaksi aman via DOKU Sandbox API
                  </li>
                </ul>
              </div>

              <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                  Pengajar
                </div>
                <div className="mt-3 flex items-center gap-3">
                  {course.instructor.avatarUrl ? (
                    <img
                      src={course.instructor.avatarUrl}
                      alt={course.instructor.name}
                      className="h-12 w-12 rounded-full border-2 border-amber-200 bg-amber-50"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-200 text-sm font-extrabold text-amber-900">
                      {course.instructor.name.slice(0, 1)}
                    </div>
                  )}
                  <div>
                    <div className="font-display text-sm font-bold text-stone-900">
                      {course.instructor.name}
                    </div>
                    <div className="text-xs font-semibold text-stone-500">
                      {course.instructor.title || "Mentor"}
                    </div>
                  </div>
                </div>
                {course.instructor.bio && (
                  <p className="mt-3 text-xs font-semibold leading-relaxed text-stone-600">
                    {course.instructor.bio}
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
