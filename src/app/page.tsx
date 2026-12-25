import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { Footer } from "@/components/Footer";
import {
  BuildingBlocksSvg,
  CrayonPencilSvg,
  OpenBookKidSvg,
  PaperPlaneSvg,
  RainbowArchSvg,
  SmilingCloudSvg,
  SparkleStarSvg,
  SunnyMascotSvg,
  TrophySunSvg,
} from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";
import {
  getFeaturedCourses,
  getPublicStats,
  listCategoriesWithCounts,
} from "@/modules/catalog/service";
import { getExchangeRates } from "@/modules/external-api/exchange-rate";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, featuredCourses, categories, fx] = await Promise.all([
    getPublicStats(),
    getFeaturedCourses(3),
    listCategoriesWithCounts(),
    getExchangeRates(),
  ]);

  const statThemes = [
    { label: "Kelas Ceria", value: stats.courses, bg: "bg-amber-100 border-amber-300", icon: OpenBookKidSvg },
    { label: "Topik Belajar", value: stats.categories, bg: "bg-sky-100 border-sky-300", icon: BuildingBlocksSvg },
    { label: "Teman Belajar", value: stats.students, bg: "bg-rose-100 border-rose-300", icon: SunnyMascotSvg },
    { label: "Total Pendaftaran", value: stats.enrollments, bg: "bg-emerald-100 border-emerald-300", icon: TrophySunSvg },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Kindergarten Warming Section */}
        <section className="relative overflow-hidden border-b-2 border-amber-200 bg-playful-dots">
          {/* Decorative Floating SVGs */}
          <div className="pointer-events-none absolute top-8 left-6 hidden opacity-90 md:block">
            <SmilingCloudSvg className="h-16 w-28" />
          </div>
          <div className="pointer-events-none absolute top-10 right-10 hidden opacity-95 lg:block">
            <PaperPlaneSvg className="h-16 w-16" />
          </div>
          <div className="pointer-events-none absolute bottom-10 left-12 hidden opacity-95 lg:block">
            <CrayonPencilSvg className="h-14 w-14" />
          </div>
          <div className="pointer-events-none absolute right-14 bottom-6 hidden opacity-95 md:block">
            <RainbowArchSvg className="h-20 w-36" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-22">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-amber-300 bg-white px-4 py-1.5 text-xs font-extrabold text-amber-800 shadow-sm">
                <SparkleStarSvg className="h-4 w-4" />
                <span>Next.js · Google OAuth SSO · DOKU Sandbox · n8n</span>
              </div>

              <div className="mt-5 flex justify-center">
                <SunnyMascotSvg className="h-20 w-20 drop-shadow-sm" />
              </div>

              <h1 className="font-display mt-3 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
                Ruang Belajar{" "}
                <span className="relative inline-block text-amber-500">
                  Ceria &amp; Hangat
                  <svg
                    viewBox="0 0 220 16"
                    className="absolute -bottom-2 left-0 w-full"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 11C58 2 162 2 216 11"
                      stroke="#fbbf24"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                untuk Masa Depan Cerah
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base font-semibold leading-relaxed text-stone-600 sm:text-lg">
                Platform Learning Management System (LMS) dan Content Management System (CMS)
                bernuansa ramah anak dengan login Google OAuth SSO, pembayaran DOKU Sandbox,
                API eksternal, serta otomasi workflow n8n.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/courses"
                  className="shadow-bouncy inline-flex items-center gap-2 rounded-full bg-amber-400 px-7 py-3.5 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300"
                >
                  Mulai Jelajahi Kelas
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cms"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-amber-300 bg-white px-7 py-3.5 text-sm font-extrabold text-stone-800 shadow-sm transition hover:bg-amber-50"
                >
                  Buka CMS Studio
                </Link>
              </div>
            </div>

            {/* Warm Pastel Stats Strip */}
            <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
              {statThemes.map((item) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`shadow-warm flex flex-col items-center rounded-3xl border-2 p-5 text-center ${item.bg}`}
                  >
                    <IconComp className="h-10 w-10" />
                    <div className="font-display mt-2 text-3xl font-bold text-stone-900">
                      {item.value}
                    </div>
                    <div className="mt-0.5 text-xs font-extrabold text-stone-600">
                      {item.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Courses */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                <SparkleStarSvg className="h-3.5 w-3.5" />
                Kelas Pilihan
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Kelas Seru Minggu Ini
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-white px-4 py-2 text-sm font-extrabold text-amber-800 transition hover:bg-amber-100"
            >
              Lihat semua kelas
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} currency="IDR" rates={fx.rates} />
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="border-y-2 border-amber-200 bg-amber-50/50">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center text-center">
              <BuildingBlocksSvg className="h-14 w-14" />
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Pojok Belajar &amp; Kategori
              </h2>
              <p className="mt-1.5 max-w-xl text-sm font-semibold text-stone-600">
                Semua kategori dikelola dinamis dari CMS Studio sehingga mudah diperbarui kapan saja.
              </p>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/courses?category=${cat.slug}`}
                  className="group shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-5 transition hover:-translate-y-1 hover:border-amber-400"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white/70 text-white shadow-sm"
                    style={{ backgroundColor: cat.color }}
                  >
                    <OpenBookKidSvg className="h-8 w-8" />
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-stone-900 group-hover:text-amber-700">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold leading-relaxed text-stone-600">
                    {cat.description || "Kumpulan kelas ceria untuk membangun skill masa depan."}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                    {cat._count.courses} kelas →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture Pillars */}
        <section
          id="architecture"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
              Arsitektur Modern
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Ramah di Tampilan, Kuat di Sistem
            </h2>
            <p className="mt-2 text-sm font-semibold text-stone-600">
              Seluruh spesifikasi technical test diimplementasikan modular tanpa Firebase.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                svg: OpenBookKidSvg,
                bg: "bg-sky-50 border-sky-200",
                title: "API Connection",
                desc: "REST API internal lengkap + Frankfurter Exchange Rate API & Open Library API dengan TTL cache dan fallback.",
              },
              {
                svg: TrophySunSvg,
                bg: "bg-amber-50 border-amber-300",
                title: "DOKU Sandbox",
                desc: "Integrasi resmi DOKU Checkout Sandbox API (Digest + HMACSHA256 Signature), status sync, dan webhook handler.",
              },
              {
                svg: PaperPlaneSvg,
                bg: "bg-emerald-50 border-emerald-200",
                title: "n8n Automation",
                desc: "Event bus outbound untuk event kelas, order, bayar, enrollment & sertifikat + inbound callback & retry.",
              },
              {
                svg: SunnyMascotSvg,
                bg: "bg-rose-50 border-rose-200",
                title: "Google OAuth SSO",
                desc: "Sign In & Sign Up sekali klik via Google OAuth 2.0, dipadukan autentikasi lokal scrypt & RBAC CMS.",
              },
            ].map((item) => {
              const SvgIcon = item.svg;
              return (
                <div
                  key={item.title}
                  className={`shadow-warm rounded-3xl border-2 p-6 ${item.bg}`}
                >
                  <SvgIcon className="h-12 w-12" />
                  <h3 className="font-display mt-4 text-lg font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-stone-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Demo Banner */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-100 to-orange-100 p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
              <div>
                <h3 className="font-display text-base font-bold text-stone-900">
                  Coba Langsung CMS, DOKU Sandbox &amp; Google OAuth!
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-stone-700">
                  Akun Demo Admin: <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">admin@learnflow.id / admin123</code> ·
                  Siswa: <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">student@learnflow.id / student123</code>
                </p>
              </div>
            </div>
            <Link
              href="/login"
              className="shadow-bouncy shrink-0 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-amber-950 transition hover:bg-amber-300"
            >
              Masuk Sekarang
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
