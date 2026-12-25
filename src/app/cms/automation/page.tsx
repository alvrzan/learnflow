import { Workflow } from "lucide-react";
import { AutomationHubClient } from "@/components/AutomationHubClient";
import { requirePageRole } from "@/lib/auth";
import { AUTOMATION_EVENT_CATALOG } from "@/modules/automation/events";
import {
  getAutomationSummary,
  listWebhookDeliveries,
} from "@/modules/automation/service";

export const dynamic = "force-dynamic";

export default async function CmsAutomationPage() {
  const user = await requirePageRole(["ADMIN", "INSTRUCTOR"]);
  const [summary, deliveries] = await Promise.all([
    getAutomationSummary(),
    listWebhookDeliveries(50),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          n8n Automation Hub
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Event Bus &amp; Webhook n8n
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          File workflow siap import tersedia di folder{" "}
          <code className="font-mono font-semibold text-slate-700">n8n/workflows/</code>.
          Jalankan <code className="font-mono font-semibold text-slate-700">docker compose up -d</code>{" "}
          untuk menyalakan instance n8n lokal.{" "}
          <a
            href="/api/cms/automation/email-preview"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-amber-700 underline hover:text-amber-900"
          >
            Preview Template Email Student →
          </a>
        </p>
      </div>

      {/* Config Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Event</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{summary.total}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Delivered</div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600">
            {summary.delivered}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Failed / Skipped</div>
          <div className="mt-2 text-2xl font-extrabold text-amber-600">
            {summary.failed + summary.skipped}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Success Rate</div>
          <div className="mt-2 text-2xl font-extrabold text-indigo-600">
            {summary.successRate}%
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <Workflow className="h-4 w-4 text-emerald-600" />
          Endpoint Konfigurasi Aktif
        </div>
        <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="font-semibold text-slate-500">N8N_WEBHOOK_URL (Events)</dt>
            <dd className="mt-1 truncate font-mono text-slate-800">
              {summary.n8nWebhookUrl || "(belum dikonfigurasi)"}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="font-semibold text-slate-500">
              N8N_BROADCAST_WEBHOOK_URL (Course Published)
            </dt>
            <dd className="mt-1 truncate font-mono text-slate-800">
              {summary.n8nBroadcastWebhookUrl || "(fallback ke default webhook URL)"}
            </dd>
          </div>
        </dl>
      </div>

      <AutomationHubClient
        isAdmin={user.role === "ADMIN"}
        deliveries={deliveries.map((d) => ({
          ...d,
          createdAt: d.createdAt.toISOString(),
        }))}
      />

      {/* Event Catalog */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900">
          Katalog Domain Event yang Dikirim ke n8n
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {AUTOMATION_EVENT_CATALOG.map((item) => (
            <div key={item.event} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <code className="font-mono text-xs font-bold text-indigo-600">
                  {item.event}
                </code>
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  {item.target}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-bold text-slate-900">{item.title}</div>
              <p className="mt-0.5 text-[11px] text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
