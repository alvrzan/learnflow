"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
}

interface CourseInitial {
  id: string;
  title: string;
  summary: string;
  description: string;
  priceIdr: number;
  level: string;
  status: string;
  categoryId: string;
  thumbnailUrl: string | null;
  topicKeyword: string | null;
  durationLabel: string;
  featured: boolean;
}

export function CourseForm({
  categories,
  initial,
}: {
  categories: CategoryOption[];
  initial?: CourseInitial;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || "");
  const [summary, setSummary] = useState(initial?.summary || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [priceIdr, setPriceIdr] = useState(String(initial?.priceIdr ?? 199000));
  const [level, setLevel] = useState(initial?.level || "BEGINNER");
  const [status, setStatus] = useState(initial?.status || "DRAFT");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId || categories[0]?.id || ""
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl || "");
  const [topicKeyword, setTopicKeyword] = useState(initial?.topicKeyword || "");
  const [durationLabel, setDurationLabel] = useState(initial?.durationLabel || "4 jam");
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload = {
        title,
        summary,
        description,
        priceIdr: Number(priceIdr),
        level,
        status,
        categoryId,
        thumbnailUrl,
        topicKeyword,
        durationLabel,
        featured,
      };
      const url = initial ? `/api/cms/courses/${initial.id}` : "/api/cms/courses";
      const method = initial ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({
          type: "err",
          text: json.error?.message || "Gagal menyimpan kelas",
        });
        return;
      }

      if (!initial) {
        router.push(`/cms/courses/${json.data.id}`);
        router.refresh();
      } else {
        setMessage({ type: "ok", text: "Perubahan kelas berhasil disimpan." });
        router.refresh();
      }
    } catch {
      setMessage({ type: "err", text: "Terjadi kesalahan jaringan" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Judul Kelas
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Mastering Next.js & n8n Automation"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Ringkasan Singkat
          </label>
          <input
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="1–2 kalimat yang tampil pada kartu katalog"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Deskripsi Lengkap
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Kategori
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Level
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="BEGINNER">Pemula</option>
            <option value="INTERMEDIATE">Menengah</option>
            <option value="ADVANCED">Lanjutan</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Harga (IDR, isi 0 jika gratis)
          </label>
          <input
            type="number"
            min={0}
            required
            value={priceIdr}
            onChange={(e) => setPriceIdr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Status Publikasi
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED (trigger n8n)</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Estimasi Durasi
          </label>
          <input
            value={durationLabel}
            onChange={(e) => setDurationLabel(e.target.value)}
            placeholder="4 jam 30 mnt"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Keyword Buku (Open Library API)
          </label>
          <input
            value={topicKeyword}
            onChange={(e) => setTopicKeyword(e.target.value)}
            placeholder="nextjs architecture"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            URL Thumbnail (opsional)
          </label>
          <input
            type="url"
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:col-span-2">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Tampilkan sebagai kelas unggulan di halaman utama
        </label>
      </div>

      {message && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
            message.type === "ok"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {initial ? "Simpan Perubahan" : "Buat Kelas & Lanjut Susun Kurikulum"}
        </button>
      </div>
    </form>
  );
}
