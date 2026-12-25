"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, CreditCard, Loader2 } from "lucide-react";

export function EnrollButton({
  courseId,
  courseSlug,
  priceIdr,
  isAuthenticated,
  isEnrolled,
  currency = "IDR",
}: {
  courseId: string;
  courseSlug: string;
  priceIdr: number;
  isAuthenticated: boolean;
  isEnrolled: boolean;
  currency?: "IDR" | "USD" | "SGD" | "EUR";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isEnrolled) {
    return (
      <button
        onClick={() => router.push(`/learn/${courseSlug}`)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-600"
      >
        <CheckCircle2 className="h-4 w-4" />
        Lanjutkan Belajar
      </button>
    );
  }

  async function handleEnroll() {
    if (!isAuthenticated) {
      router.push(`/login?next=/courses/${courseSlug}`);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          currency,
          paymentMethod: "DOKU_CHECKOUT",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Gagal membuat transaksi DOKU Sandbox");
        return;
      }

      if (json.data.mode === "ENROLLED_FREE" || json.data.mode === "ALREADY_ENROLLED") {
        router.push(`/learn/${courseSlug}`);
        router.refresh();
      } else {
        router.push(`/checkout/${json.data.order.orderCode}`);
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {priceIdr > 0 && (
        <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-900">
          Pembayaran via <strong>DOKU Checkout Sandbox</strong> (VA, QRIS, E-Wallet, Kartu)
        </div>
      )}

      {error && (
        <p className="rounded-2xl border-2 border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700">
          {error}
        </p>
      )}

      <button
        onClick={handleEnroll}
        disabled={loading}
        className="shadow-bouncy flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3.5 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Menghubungkan ke DOKU...
          </>
        ) : priceIdr === 0 ? (
          <>
            Daftar Gratis Sekarang
            <ArrowRight className="h-4 w-4" />
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4" />
            Beli Kelas via DOKU
          </>
        )}
      </button>

      {!isAuthenticated && (
        <p className="text-center text-[11px] font-semibold text-stone-500">
          Masuk dengan Google SSO atau akun demo untuk lanjut checkout.
        </p>
      )}
    </div>
  );
}
