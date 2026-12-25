"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw, Send } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

interface DeliveryRow {
  id: string;
  eventName: string;
  targetUrl: string;
  status: string;
  httpStatus: number | null;
  attempts: number;
  payloadJson: string;
  responseSnippet: string | null;
  errorMessage: string | null;
  createdAt: string;
}

export function AutomationHubClient({
  deliveries,
  isAdmin,
}: {
  deliveries: DeliveryRow[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [pinging, setPinging] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<DeliveryRow | null>(null);
  const [feedback, setFeedback] = useState("");

  async function handlePing() {
    setPinging(true);
    setFeedback("");
    try {
      const res = await fetch("/api/cms/automation/ping", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setFeedback(
          `Ping selesai dengan status ${json.data.status}${
            json.data.httpStatus ? ` (HTTP ${json.data.httpStatus})` : ""
          }.`
        );
        router.refresh();
      } else {
        setFeedback(json.error?.message || "Ping gagal");
      }
    } finally {
      setPinging(false);
    }
  }

  async function handleRetry(id: string) {
    setRetryingId(id);
    try {
      await fetch(`/api/cms/automation/${id}/retry`, { method: "POST" });
      router.refresh();
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-extrabold text-slate-900">
          Riwayat Pengiriman Webhook (Outbound &amp; Inbound)
        </h2>
        {isAdmin && (
          <button
            onClick={handlePing}
            disabled={pinging}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {pinging ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Test Ping n8n
          </button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-medium text-indigo-800">
          {feedback}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Event</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Attempt</th>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Belum ada log pengiriman webhook.
                  </td>
                </tr>
              ) : (
                deliveries.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <span className="font-mono font-bold text-indigo-600">
                        {row.eventName}
                      </span>
                      {row.errorMessage && (
                        <div className="mt-0.5 max-w-xs truncate text-[10px] text-rose-600">
                          {row.errorMessage}
                        </div>
                      )}
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3.5 font-mono text-[11px] text-slate-500">
                      {row.targetUrl}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={row.status}
                        label={row.httpStatus ? `${row.status} (${row.httpStatus})` : row.status}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{row.attempts}x</td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {formatDateTime(row.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelected(row)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Payload
                        </button>
                        {isAdmin && row.status !== "DELIVERED" && (
                          <button
                            onClick={() => handleRetry(row.id)}
                            disabled={retryingId === row.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                          >
                            {retryingId === row.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3 w-3" />
                            )}
                            Retry
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-xs text-slate-100">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-emerald-400">
              {selected.eventName} · {selected.status}
            </span>
            <button
              onClick={() => setSelected(null)}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
            >
              Tutup
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-[11px] text-sky-300">
            {(() => {
              try {
                return JSON.stringify(JSON.parse(selected.payloadJson), null, 2);
              } catch {
                return selected.payloadJson;
              }
            })()}
          </pre>
          {(selected.responseSnippet || selected.errorMessage) && (
            <div className="mt-3 rounded-xl bg-slate-800/80 p-3 font-mono text-[11px] text-slate-300">
              Response: {selected.responseSnippet || selected.errorMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
