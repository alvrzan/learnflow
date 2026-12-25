"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { formatIdr, getLevelLabel } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

interface CmsCourseRow {
  id: string;
  title: string;
  slug: string;
  priceIdr: number;
  level: string;
  status: string;
  category: { name: string; color: string };
  instructor: { name: string };
  totalLessons: number;
  enrollmentsCount: number;
}

export function CmsCourseTable({ courses }: { courses: CmsCourseRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function togglePublish(course: CmsCourseRow) {
    setBusyId(course.id);
    const nextStatus = course.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/cms/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(course: CmsCourseRow) {
    if (!confirm(`Hapus kelas "${course.title}" beserta seluruh modul dan materinya?`)) {
      return;
    }
    setBusyId(course.id);
    try {
      const res = await fetch(`/api/cms/courses/${course.id}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Kelas</th>
              <th className="px-4 py-3.5">Kategori</th>
              <th className="px-4 py-3.5">Harga</th>
              <th className="px-4 py-3.5">Konten</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((course) => (
              <tr key={course.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-4">
                  <div className="font-bold text-slate-900">{course.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {course.instructor.name} · {getLevelLabel(course.level)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: course.category.color }}
                  >
                    {course.category.name}
                  </span>
                </td>
                <td className="px-4 py-4 font-bold text-slate-900">
                  {formatIdr(course.priceIdr)}
                </td>
                <td className="px-4 py-4 text-slate-600">
                  {course.totalLessons} materi · {course.enrollmentsCount} siswa
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={course.status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => togglePublish(course)}
                      disabled={busyId === course.id}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
                    >
                      {busyId === course.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : course.status === "PUBLISHED" ? (
                        "Unpublish"
                      ) : (
                        "Publish"
                      )}
                    </button>
                    <Link
                      href={`/cms/courses/${course.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Link>
                    <Link
                      href={`/courses/${course.slug}`}
                      target="_blank"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Preview halaman publik"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      onClick={() => handleDelete(course)}
                      disabled={busyId === course.id}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      title="Hapus kelas"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
