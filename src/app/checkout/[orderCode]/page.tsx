import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CheckoutSimulator } from "@/components/CheckoutSimulator";
import { Footer } from "@/components/Footer";
import { TrophySunSvg } from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";
import { requirePageUser } from "@/lib/auth";
import { formatDateTime, formatIdr } from "@/lib/format";
import { getOrderForCheckout } from "@/modules/payments/service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const user = await requirePageUser("/login");
  const { orderCode } = await params;

  let order;
  try {
    order = await getOrderForCheckout(orderCode, user.id, user.role);
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Ruang Belajar
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100">
                <TrophySunSvg className="h-9 w-9" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-stone-900">
                  Checkout Pembayaran DOKU
                </h1>
                <p className="font-mono text-xs font-semibold text-stone-500">
                  {order.orderCode}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <CheckoutSimulator
                orderCode={order.orderCode}
                courseSlug={order.course.slug}
                initialStatus={order.status}
                paymentUrl={order.paymentUrl}
                provider={order.provider}
              />
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-stone-900">
                Ringkasan Pesanan
              </h2>
              <div className="mt-4 flex gap-3">
                {order.course.thumbnailUrl && (
                  <img
                    src={order.course.thumbnailUrl}
                    alt={order.course.title}
                    className="h-14 w-20 rounded-xl border-2 border-amber-100 object-cover"
                  />
                )}
                <div>
                  <div className="line-clamp-2 text-sm font-extrabold text-stone-900">
                    {order.course.title}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-stone-500">
                    {order.course.durationLabel}
                  </div>
                </div>
              </div>

              <dl className="mt-5 space-y-2.5 border-t-2 border-dashed border-amber-100 pt-4 text-xs font-semibold">
                <div className="flex justify-between">
                  <dt className="text-stone-500">Gateway</dt>
                  <dd className="font-mono font-extrabold uppercase text-amber-700">
                    {order.provider}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Token / Ref</dt>
                  <dd className="max-w-[160px] truncate font-mono text-stone-700">
                    {order.externalRef || "-"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Batas Waktu</dt>
                  <dd className="text-stone-700">{formatDateTime(order.expiresAt)}</dd>
                </div>
                <div className="flex justify-between border-t-2 border-dashed border-amber-100 pt-3 text-base">
                  <dt className="font-display font-bold text-stone-900">Total</dt>
                  <dd className="font-display font-bold text-amber-700">
                    {formatIdr(order.amountIdr)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                Log Transaksi
              </h3>
              <ul className="mt-3 space-y-2 text-[11px] font-semibold">
                {order.transactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2"
                  >
                    <span className="font-mono font-bold text-stone-800">
                      {tx.eventType}
                    </span>
                    <span className="text-amber-700">{tx.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
