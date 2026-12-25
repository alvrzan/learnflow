"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

interface CategoryOption {
  slug: string;
  name: string;
}

export function CatalogControls({
  categories,
  fxSource,
  fxDate,
}: {
  categories: CategoryOption[];
  fxSource: string;
  fxDate: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    router.push(`/courses?${next.toString()}`);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    updateParam("q", query.trim());
  }

  return (
    <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-4">
      <div className="grid gap-3 md:grid-cols-12">
        <form onSubmit={handleSearch} className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-amber-600" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kelas seru atau topik belajar..."
            className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50/50 py-2.5 pr-20 pl-10 text-sm font-semibold text-stone-900 outline-none transition focus:border-amber-400 focus:bg-white"
          />
          <button
            type="submit"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-amber-950 hover:bg-amber-300"
          >
            Cari
          </button>
        </form>

        <div className="md:col-span-3">
          <select
            value={params.get("category") || "all"}
            onChange={(e) => updateParam("category", e.target.value)}
            className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50/50 px-3 py-2.5 text-sm font-bold text-stone-700 outline-none focus:border-amber-400 focus:bg-white"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={params.get("level") || "all"}
            onChange={(e) => updateParam("level", e.target.value)}
            className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50/50 px-3 py-2.5 text-sm font-bold text-stone-700 outline-none focus:border-amber-400 focus:bg-white"
          >
            <option value="all">Semua Level</option>
            <option value="BEGINNER">Pemula</option>
            <option value="INTERMEDIATE">Menengah</option>
            <option value="ADVANCED">Lanjutan</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={params.get("currency") || "IDR"}
            onChange={(e) => updateParam("currency", e.target.value)}
            className="w-full rounded-2xl border-2 border-amber-400 bg-amber-100 px-3 py-2.5 text-sm font-extrabold text-amber-950 outline-none"
          >
            <option value="IDR">Harga: IDR</option>
            <option value="USD">Harga: USD</option>
            <option value="SGD">Harga: SGD</option>
            <option value="EUR">Harga: EUR</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-amber-100 pt-3 text-xs font-semibold text-stone-500">
        <div className="inline-flex flex-wrap items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-amber-600" />
          <span>Urutkan:</span>
          {[
            { value: "newest", label: "Terbaru" },
            { value: "popular", label: "Terpopuler" },
            { value: "price_asc", label: "Termurah" },
            { value: "price_desc", label: "Termahal" },
          ].map((opt) => {
            const active = (params.get("sort") || "newest") === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateParam("sort", opt.value)}
                className={`rounded-full px-2.5 py-0.5 font-bold transition ${
                  active
                    ? "bg-amber-300 text-amber-950"
                    : "hover:bg-amber-100 hover:text-amber-900"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              fxSource === "FALLBACK" ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />
          <span>
            Kurs Frankfurter API: <strong>{fxSource}</strong> ({fxDate})
          </span>
        </div>
      </div>
    </div>
  );
}
