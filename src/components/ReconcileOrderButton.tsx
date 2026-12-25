"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";

export function ReconcileOrderButton({ orderCode }: { orderCode: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleReconcile() {
    if (!confirm(`Tandai order ${orderCode} sebagai PAID & aktifkan enrollment siswa?`)) {
      return;
    }
    setLoading(true);
    try {
      await fetch(`/api/cms/orders/${orderCode}/reconcile`, { method: "POST" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleReconcile}
      disabled={loading}
      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        <CheckCircle2 className="h-3 w-3" />
      )}
      Mark PAID
    </button>
  );
}
