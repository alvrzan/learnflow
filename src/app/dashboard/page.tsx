import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Footer } from "@/components/Footer";
import {
  OpenBookKidSvg,
  SparkleStarSvg,
  SunnyMascotSvg,
  TrophySunSvg,
} from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import { requirePageUser } from "@/lib/auth";
import { formatDate, formatIdr } from "@/lib/format";
import { getStudentDashboardData } from "@/modules/enrollments/service";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const user = await requirePageUser("/login?next=/dashboard");
  const { enrollments, orders, certificates } = await getStudentDashboardData(user.id);

  const completedCount = enrollments.filter((e) => e.status === "COMPLETED").length;

  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3.5">
            <SunnyMascotSvg className="h-14 w-14" />
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Ruang Belajar
              </span>
              <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Halo, {user.name}!
              </h1>
              <p className="text-sm font-semibold text-stone-600">
                Pantau progres belajarmu, sertifikat bintang, dan riwayat pembayaran DOKU.
              </p>
            </div>
          </div>
          <Link
            href="/courses"
            className="shadow-bouncy inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300"
          >
            Cari Kelas Baru
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="shadow-warm flex items-center justify-between rounded-3xl border-2 border-amber-200 bg-amber-50 p-5">
            <div>
              <span className="text-xs font-extrabold text-amber-800">Kelas Aktif</span>
              <div className="font-display mt-1 text-3xl font-bold text-stone-900">
                {enrollments.length}
              </div>
            </div>
            <OpenBookKidSvg className="h-12 w-12" />
          </div>
          <div className="shadow-warm flex items-center justify-between rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-5">
            <div>
              <span className="text-xs font-extrabold text-emerald-800">Kelas Selesai</span>
              <div className="font-display mt-1 text-3xl font-bold text-stone-900">
                {completedCount}
              </div>
            </div>
            <SparkleStarSvg className="h-11 w-11" />
          </div>
          <div className="shadow-warm flex items-center justify-between rounded-3xl border-2 border-sky-200 bg-sky-50 p-5">
            <div>
              <span className="text-xs font-extrabold text-sky-800">Sertifikat Diraih</span>
              <div className="font-display mt-1 text-3xl font-bold text-stone-900">
                {certificates.length}
              </div>
            </div>
            <TrophySunSvg className="h-12 w-12" />
          </div>
        </div>

        {/* Enrolled Courses */}
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-stone-900">Kelas Saya</h2>
          {enrollments.length === 0 ? (
            <div className="mt-4 rounded-3xl border-2 border-dashed border-amber-300 bg-white p-10 text-center">
              <OpenBookKidSvg className="mx-auto h-14 w-14" />
              <p className="mt-2 text-sm font-bold text-stone-700">
                Kamu belum terdaftar di kelas mana pun.
              </p>
              <Link
                href="/courses"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-700 hover:underline"
              >
                Pilih kelas pertama kamu →
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {enrollments.map((enr) => {
                const totalLessons = enr.course.modules.reduce(
                  (acc, m) => acc + m._count.lessons,
                  0
                );
                return (
                  <div
                    key={enr.id}
                    className="shadow-warm flex flex-col rounded-3xl border-2 border-amber-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-3 py-0.5 text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: enr.course.category.color }}
                      >
                        {enr.course.category.name}
                      </span>
                      <StatusBadge status={enr.status} />
                    </div>
                    <h3 className="font-display mt-3 line-clamp-2 text-base font-bold text-stone-900">
                      {enr.course.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-stone-500">
                      {enr.course.instructor.name} · {totalLessons} materi
                    </p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="text-stone-600">Progress</span>
                        <span className="text-amber-700">{enr.progressPercent}%</span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-amber-100">
                        <div
                          className={`h-full rounded-full transition-all ${
                            enr.progressPercent >= 100
                              ? "bg-emerald-500"
                              : "bg-amber-400"
                          }`}
                          style={{ width: `${enr.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/learn/${enr.course.slug}`}
                      className="shadow-bouncy mt-5 inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-amber-950 transition hover:bg-amber-300"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {enr.progressPercent >= 100 ? "Ulas Kembali" : "Lanjutkan Belajar"}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Certificates & Orders Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
            <div className="flex items-center gap-2.5">
              <TrophySunSvg className="h-7 w-7" />
              <h2 className="font-display text-lg font-bold text-stone-900">
                Sertifikat Bintang
              </h2>
            </div>
            {certificates.length === 0 ? (
              <p className="mt-4 text-xs font-semibold text-stone-500">
                Selesaikan 100% materi kelas untuk mendapatkan sertifikat otomatis (trigger n8n{" "}
                <code className="font-mono">certificate.issued</code>).
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-amber-100">
                {certificates.map((cert) => (
                  <li key={cert.id} className="py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-stone-900">
                          {cert.course.title}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] font-bold text-amber-700">
                          {cert.certificateCode}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-stone-500">
                        {formatDate(cert.issuedAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
            <div className="flex items-center gap-2.5">
              <SparkleStarSvg className="h-6 w-6" />
              <h2 className="font-display text-lg font-bold text-stone-900">
                Riwayat Transaksi DOKU
              </h2>
            </div>
            {orders.length === 0 ? (
              <p className="mt-4 text-xs font-semibold text-stone-500">
                Belum ada transaksi berbayar.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-amber-100">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/checkout/${order.orderCode}`}
                        className="font-mono font-extrabold text-amber-700 hover:underline"
                      >
                        {order.orderCode}
                      </Link>
                      <div className="truncate font-semibold text-stone-700">
                        {order.course.title}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {order.provider.toUpperCase()} · {formatDate(order.createdAt)}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-extrabold text-stone-900">
                        {formatIdr(order.amountIdr)}
                      </div>
                      <div className="mt-1">
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
