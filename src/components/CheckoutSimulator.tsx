"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";

export function CheckoutSimulator({
  orderCode,
  courseSlug,
  initialStatus,
  paymentUrl,
  provider,
}: {
  orderCode: string;
  courseSlug: string;
  initialStatus: string;
  paymentUrl: string | null;
  provider: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err" | "info"; text: string } | null>(null);
  const [webhookTrace, setWebhookTrace] = useState<{
    signature?: string;
    payload: Record<string, unknown>;
  } | null>(null);

  async function syncDokuStatus() {
    setLoading("SYNC");
    setMessage(null);
    try {
      const res = await fetch(`/api/payments/doku/status/${orderCode}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({
          type: "err",
          text: json.error?.message || "Gagal mengecek status di DOKU Sandbox",
        });
        return;
      }
      setStatus(json.data.mappedStatus);
      setWebhookTrace({ payload: json.data.raw });
      setMessage({
        type: json.data.mappedStatus === "PAID" ? "ok" : "info",
        text: `Status terbaru dari DOKU Sandbox: ${json.data.mappedStatus}`,
      });
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Kesalahan jaringan saat menghubungi DOKU" });
    } finally {
      setLoading(null);
    }
  }

  async function simulate(outcome: "PAID" | "FAILED" | "EXPIRED") {
    setLoading(outcome);
    setMessage(null);
    try {
      const res = await fetch("/api/payments/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode, outcome, paymentMethod: "DOKU_CHECKOUT" }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({
          type: "err",
          text: json.error?.message || "Gagal memproses simulasi",
        });
        return;
      }
      setStatus(json.data.order.status);
      setWebhookTrace({
        signature: json.data.signature,
        payload: json.data.payload,
      });
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Terjadi kesalahan jaringan" });
    } finally {
      setLoading(null);
    }
  }

  if (status === "PAID") {
    return (
      <div className="space-y-4">
        <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h3 className="font-display mt-3 text-xl font-bold text-emerald-900">
            Yeay! Pembayaran Lunas!
          </h3>
          <p className="mt-1 text-xs font-semibold text-emerald-700">
            Kelas sudah aktif dan event <code className="font-mono font-bold">payment.paid</code> &amp;{" "}
            <code className="font-mono font-bold">enrollment.created</code> telah dikirim ke n8n.
          </p>
          <button
            onClick={() => router.push(`/learn/${courseSlug}`)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-600"
          >
            Mulai Belajar Sekarang
          </button>
        </div>

        {webhookTrace && (
          <div className="rounded-2xl bg-stone-900 p-4 text-xs text-stone-100">
            <div className="flex items-center gap-1.5 font-bold text-amber-400">
              <ShieldCheck className="h-4 w-4" />
              Trace Pembayaran &amp; Verifikasi
            </div>
            {webhookTrace.signature && (
              <div className="mt-1.5 truncate font-mono text-[11px] text-stone-300">
                Signature: {webhookTrace.signature}
              </div>
            )}
            <pre className="mt-2 overflow-x-auto rounded-xl bg-stone-950 p-3 font-mono text-[11px] text-amber-200">
              {JSON.stringify(webhookTrace.payload, null, 2)}
            </pre>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-3">
        <span className="text-xs font-bold text-stone-700">Status Invoice</span>
        <StatusBadge status={status} />
      </div>

      {provider === "doku" && (
        <div className="space-y-3 rounded-3xl border-2 border-amber-300 bg-amber-50/70 p-5">
          <div className="font-display text-base font-bold text-stone-900">
            DOKU Checkout Sandbox
          </div>
          <p className="text-xs font-semibold text-stone-600">
            Klik tombol di bawah untuk menyelesaikan pembayaran di halaman resmi{" "}
            <strong>DOKU Sandbox</strong> (mendukung VA, QRIS, E-Wallet, dan Kartu), lalu klik{" "}
            <strong>Cek Status</strong> untuk menyinkronkan pembayaran ke LMS.
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            {paymentUrl && paymentUrl.startsWith("https://") && (
              <a
                href={paymentUrl}
                target="_blank"
                rel="noreferrer"
                className="shadow-bouncy inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300"
              >
                Bayar di DOKU Sandbox
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={syncDokuStatus}
              disabled={loading !== null}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-white px-5 py-3 text-sm font-extrabold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
            >
              {loading === "SYNC" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Cek Status DOKU
            </button>
          </div>
        </div>
      )}

      {message && (
        <div
          className={`rounded-2xl border-2 px-4 py-2.5 text-xs font-bold ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : message.type === "err"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-sky-200 bg-sky-50 text-sky-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Fallback Local Webhook Simulator for quick evaluation without public ngrok */}
      <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 p-4">
        <div className="text-xs font-extrabold text-stone-700">
          Simulasi Webhook Lokal (Opsional untuk Pengujian Cepat)
        </div>
        <p className="mt-0.5 text-[11px] font-semibold text-stone-500">
          Karena server lokal <code className="font-mono">localhost:3000</code> tidak terjangkau webhook publik DOKU tanpa ngrok/tunnel,
          Anda juga dapat menguji alur webhook ber-signature di sini:
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <button
            onClick={() => simulate("PAID")}
            disabled={loading !== null}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 disabled:opacity-60"
          >
            {loading === "PAID" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            Simulasi PAID
          </button>
          <button
            onClick={() => simulate("FAILED")}
            disabled={loading !== null}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-3 py-2 text-xs font-extrabold text-white hover:bg-rose-600 disabled:opacity-60"
          >
            {loading === "FAILED" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
            Simulasi FAILED
          </button>
          <button
            onClick={() => simulate("EXPIRED")}
            disabled={loading !== null}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-stone-300 bg-white px-3 py-2 text-xs font-extrabold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
          >
            {loading === "EXPIRED" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clock className="h-3.5 w-3.5" />}
            EXPIRED
          </button>
        </div>
      </div>

      {webhookTrace && (
        <div className="rounded-2xl bg-stone-900 p-4 text-xs text-stone-100">
          <div className="font-bold text-amber-400">Respons / Payload DOKU</div>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-stone-950 p-3 font-mono text-[11px] text-amber-200">
            {JSON.stringify(webhookTrace.payload, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
