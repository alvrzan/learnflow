import { CreditCard, Globe, Server, ShieldCheck, Workflow } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { checkExternalIntegrations } from "@/modules/external-api/health";

export const dynamic = "force-dynamic";

const INTERNAL_ENDPOINTS = [
  { method: "GET", path: "/api/auth/google", desc: "Start Google OAuth 2.0 SSO (Sign In / Sign Up)" },
  { method: "GET", path: "/api/auth/google/callback", desc: "Callback Google OAuth + upsert user DB" },
  { method: "POST", path: "/api/auth/login", desc: "Login lokal & buat session cookie HttpOnly" },
  { method: "POST", path: "/api/auth/register", desc: "Registrasi akun siswa baru" },
  { method: "GET", path: "/api/courses", desc: "Katalog kelas (filter q, category, level, sort)" },
  { method: "GET", path: "/api/external/exchange-rates", desc: "Proxy Frankfurter API + cache" },
  { method: "GET", path: "/api/external/books?q=", desc: "Proxy Open Library API + fallback" },
  { method: "POST", path: "/api/orders", desc: "Buat transaksi DOKU Checkout Sandbox / auto-enroll" },
  { method: "GET", path: "/api/payments/doku/status/[orderCode]", desc: "Sync status langsung dari DOKU Sandbox" },
  { method: "POST", path: "/api/payments/webhook", desc: "Webhook DOKU (HMACSHA256) & simulator lokal" },
  { method: "POST", path: "/api/enrollments/[courseId]/progress", desc: "Progress belajar & sertifikat" },
  { method: "POST", path: "/api/webhooks/n8n", desc: "Inbound callback aman dari n8n" },
];

export default async function CmsIntegrationsPage() {
  const status = await checkExternalIntegrations();

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
          API &amp; Connectivity Monitor
        </span>
        <h1 className="font-display mt-1 text-2xl font-bold text-stone-900">
          Status API Eksternal, DOKU, Google SSO &amp; n8n
        </h1>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="shadow-warm rounded-3xl border-2 border-amber-300 bg-white p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="rounded-2xl bg-amber-100 p-2.5 text-amber-700">
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  {status.paymentGateway.name}
                </h2>
                <p className="text-[11px] font-semibold text-stone-500">
                  Client-Id: {status.paymentGateway.clientIdHint}
                </p>
              </div>
            </div>
            <StatusBadge status="ACTIVE" label={status.paymentGateway.status} />
          </div>
          <div className="mt-4 rounded-2xl bg-amber-50 p-3 font-mono text-[11px] text-stone-700">
            Webhook: {status.paymentGateway.webhookEndpoint}
          </div>
        </div>

        <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="rounded-2xl bg-rose-100 p-2.5 text-rose-600">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  {status.googleOAuth.name}
                </h2>
                <p className="text-[11px] font-semibold text-stone-500">
                  {status.googleOAuth.configured
                    ? "Siap digunakan untuk Sign In / Sign Up"
                    : "Isi GOOGLE_CLIENT_ID & SECRET di .env"}
                </p>
              </div>
            </div>
            <StatusBadge
              status={status.googleOAuth.configured ? "ACTIVE" : "PENDING"}
              label={status.googleOAuth.configured ? "READY" : "NEEDS_KEY"}
            />
          </div>
          <div className="mt-4 truncate rounded-2xl bg-amber-50 p-3 font-mono text-[11px] text-stone-700">
            Callback: {status.googleOAuth.callbackUrl}
          </div>
        </div>

        <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="rounded-2xl bg-sky-100 p-2.5 text-sky-600">
                <Globe className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  {status.exchangeRate.name}
                </h2>
                <p className="text-[11px] font-semibold text-stone-500">
                  Konversi mata uang real-time
                </p>
              </div>
            </div>
            <StatusBadge
              status={status.exchangeRate.status === "FALLBACK" ? "SKIPPED" : "ACTIVE"}
              label={status.exchangeRate.status}
            />
          </div>
          <div className="mt-4 truncate rounded-2xl bg-amber-50 p-3 font-mono text-[11px] text-stone-700">
            {status.exchangeRate.endpoint}
          </div>
        </div>

        <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="rounded-2xl bg-emerald-100 p-2.5 text-emerald-700">
                <Workflow className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  {status.n8n.name}
                </h2>
                <p className="text-[11px] font-semibold text-stone-500">
                  {status.n8n.statusText}
                </p>
              </div>
            </div>
            <StatusBadge
              status={status.n8n.reachable ? "ACTIVE" : "PENDING"}
              label={status.n8n.reachable ? "ONLINE" : "OFFLINE"}
            />
          </div>
          <div className="mt-4 space-y-1 rounded-2xl bg-amber-50 p-3 font-mono text-[11px] text-stone-700">
            <div className="truncate">Outbound: {status.n8n.endpoint}</div>
            <div className="truncate">Inbound: {status.n8n.inboundCallback}</div>
          </div>
        </div>
      </div>

      <section className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-amber-700" />
          <h2 className="font-display text-base font-bold text-stone-900">
            Katalog REST API Internal
          </h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-amber-100">
              {INTERNAL_ENDPOINTS.map((ep) => (
                <tr key={ep.path}>
                  <td className="w-20 py-2.5">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-amber-900">
                      {ep.method}
                    </span>
                  </td>
                  <td className="py-2.5 font-mono font-bold text-stone-800">{ep.path}</td>
                  <td className="py-2.5 font-semibold text-stone-600">{ep.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
