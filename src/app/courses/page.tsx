import { Suspense } from "react";
import { CatalogControls } from "@/components/CatalogControls";
import { CourseCard } from "@/components/CourseCard";
import { Footer } from "@/components/Footer";
import {
  OpenBookKidSvg,
  SmilingCloudSvg,
  SparkleStarSvg,
} from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";
import {
  listCategoriesWithCounts,
  listPublishedCourses,
} from "@/modules/catalog/service";
import {
  getExchangeRates,
  type SupportedCurrency,
} from "@/modules/external-api/exchange-rate";

export const dynamic = "force-dynamic";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const currency = (
    ["IDR", "USD", "SGD", "EUR"].includes(sp.currency || "")
      ? sp.currency
      : "IDR"
  ) as SupportedCurrency;

  const [courses, categories, fx] = await Promise.all([
    listPublishedCourses({
      q: sp.q,
      category: sp.category,
      level: sp.level,
      sort: sp.sort as "newest" | "price_asc" | "price_desc" | "popular" | undefined,
    }),
    listCategoriesWithCounts(),
    getExchangeRates(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="relative mb-6 flex items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
              <SparkleStarSvg className="h-3.5 w-3.5" />
              Katalog Kelas
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-stone-900">
              Pilih Petualangan Belajarmu
            </h1>
            <p className="mt-1 text-sm font-semibold text-stone-600">
              Harga dapat dikonversi real-time ke USD, SGD, atau EUR melalui Frankfurter API.
            </p>
          </div>
          <SmilingCloudSvg className="hidden h-14 w-24 sm:block" />
        </div>

        <Suspense fallback={<div className="h-28 rounded-3xl bg-amber-100 animate-pulse" />}>
          <CatalogControls
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            fxSource={fx.source}
            fxDate={fx.updatedAt}
          />
        </Suspense>

        <div className="mt-8">
          <p className="mb-4 text-xs font-bold text-stone-500">
            Menampilkan <strong className="text-amber-800">{courses.length}</strong> kelas
            {sp.q ? ` untuk pencarian "${sp.q}"` : ""}
          </p>

          {courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-amber-300 bg-white py-16 text-center">
              <OpenBookKidSvg className="h-16 w-16" />
              <h3 className="font-display mt-3 text-lg font-bold text-stone-800">
                Belum ada kelas yang cocok
              </h3>
              <p className="mt-1 text-sm font-semibold text-stone-500">
                Coba ubah kata kunci pencarian atau pilih kategori lain.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  currency={currency}
                  rates={fx.rates}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
