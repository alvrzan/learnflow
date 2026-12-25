import { ReconcileOrderButton } from "@/components/ReconcileOrderButton";
import { StatusBadge } from "@/components/StatusBadge";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatIdr } from "@/lib/format";
import { listCmsOrders } from "@/modules/cms/service";

export const dynamic = "force-dynamic";

export default async function CmsOrdersPage() {
  const user = await requirePageRole(["ADMIN", "INSTRUCTOR"]);
  const orders = await listCmsOrders();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          Billing &amp; Payment Gateway
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Monitoring Transaksi &amp; Rekonsiliasi
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Seluruh invoice pembayaran masuk melalui adapter Payment Gateway (mock/midtrans).
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Order Code</th>
                <th className="px-4 py-3.5">Siswa</th>
                <th className="px-4 py-3.5">Kelas</th>
                <th className="px-4 py-3.5">Metode</th>
                <th className="px-4 py-3.5">Nominal</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    Belum ada transaksi.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-mono font-bold text-slate-900">
                        {order.orderCode}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {formatDateTime(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-800">{order.user.name}</div>
                      <div className="text-[11px] text-slate-500">{order.user.email}</div>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{order.course.title}</td>
                    <td className="px-4 py-4">
                      <span className="font-mono text-[11px] font-semibold text-slate-700">
                        {order.paymentMethod}
                      </span>
                      <div className="text-[10px] uppercase text-slate-400">
                        {order.provider}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-bold text-slate-900">
                      {formatIdr(order.amountIdr)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {user.role === "ADMIN" && order.status !== "PAID" ? (
                        <ReconcileOrderButton orderCode={order.orderCode} />
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
