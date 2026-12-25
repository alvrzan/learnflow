import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  DollarSign,
  Plus,
  Users,
  Workflow,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime, formatIdr } from "@/lib/format";
import { getCmsOverview } from "@/modules/cms/service";

export const dynamic = "force-dynamic";

export default async function CmsOverviewPage() {
  const { kpis, recentOrders, recentWebhooks } = await getCmsOverview();

  const cards = [
    {
      label: "Total Pendapatan (PAID)",
      value: formatIdr(kpis.totalRevenueIdr),
      sub: `${kpis.paidOrdersCount} lunas · ${kpis.pendingOrdersCount} pending`,
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Kelas",
      value: `${kpis.publishedCourses}/${kpis.totalCourses}`,
      sub: "Published / Total di CMS",
      icon: BookOpen,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Siswa & Enrollment",
      value: `${kpis.totalEnrollments}`,
      sub: `${kpis.totalStudents} siswa terdaftar`,
      icon: Users,
      color: "bg-sky-50 text-sky-600",
    },
    {
      label: "n8n Delivery Rate",
      value: `${kpis.webhookSuccessRate}%`,
      sub: "Keberhasilan pengiriman webhook",
      icon: Workflow,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
            CMS Studio Overview
          </span>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-stone-900">
            Dashboard Manajemen LMS
          </h1>
        </div>
        <Link
          href="/cms/courses/new"
          className="shadow-bouncy inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300"
        >
          <Plus className="h-4 w-4" />
          Buat Kelas Baru
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-500">{card.label}</span>
              <span className={`rounded-xl p-2 ${card.color}`}>
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <div className="font-display mt-3 text-2xl font-bold text-stone-900">
              {card.value}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-stone-500">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Recent Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-stone-900">
              Transaksi Terbaru
            </h2>
            <Link
              href="/cms/orders"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 hover:underline"
            >
              Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-amber-100">
            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-xs font-semibold text-stone-500">
                Belum ada transaksi.
              </p>
            ) : (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-extrabold text-stone-900">
                      {order.orderCode}
                    </div>
                    <div className="truncate font-semibold text-stone-500">
                      {order.user.name} · {order.course.title}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-extrabold text-stone-900">
                      {formatIdr(order.amountIdr)}
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-stone-900">
              Log Webhook n8n Terbaru
            </h2>
            <Link
              href="/cms/automation"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 hover:underline"
            >
              Automation Hub <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-amber-100">
            {recentWebhooks.length === 0 ? (
              <p className="py-6 text-center text-xs font-semibold text-stone-500">
                Belum ada event.
              </p>
            ) : (
              recentWebhooks.map((hook) => (
                <div
                  key={hook.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-extrabold text-amber-700">
                      {hook.eventName}
                    </div>
                    <div className="truncate text-[11px] font-semibold text-stone-500">
                      {formatDateTime(hook.createdAt)} · Attempt {hook.attempts}
                    </div>
                  </div>
                  <StatusBadge status={hook.status} />
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
