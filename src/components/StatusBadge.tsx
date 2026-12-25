import { getStatusBadgeClass } from "@/lib/format";

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-[11px] font-extrabold tracking-tight ${getStatusBadgeClass(
        status
      )}`}
    >
      {label || status}
    </span>
  );
}
