import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CourseForm } from "@/components/CourseForm";
import { listCategoriesWithCounts } from "@/modules/catalog/service";

export const dynamic = "force-dynamic";

export default async function NewCoursePage() {
  const categories = await listCategoriesWithCounts();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/cms/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Kelas
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Buat Kelas Baru
        </h1>
      </div>

      <CourseForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
