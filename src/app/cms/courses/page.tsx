import Link from "next/link";
import { Plus } from "lucide-react";
import { CmsCourseTable } from "@/components/CmsCourseTable";
import { requirePageRole } from "@/lib/auth";
import { listCmsCourses } from "@/modules/cms/service";

export const dynamic = "force-dynamic";

export default async function CmsCoursesPage() {
  const user = await requirePageRole(["ADMIN", "INSTRUCTOR"]);
  const courses = await listCmsCourses(user.id, user.role);

  const rows = courses.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    priceIdr: c.priceIdr,
    level: c.level,
    status: c.status,
    category: c.category,
    instructor: c.instructor,
    totalLessons: c.modules.reduce((acc, m) => acc + m._count.lessons, 0),
    enrollmentsCount: c._count.enrollments,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            CMS Content
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Kelola Kelas &amp; Kurikulum
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Mengubah status kelas menjadi <strong>PUBLISHED</strong> otomatis mengirim event{" "}
            <code className="font-mono text-indigo-600">course.published</code> ke n8n.
          </p>
        </div>
        <Link
          href="/cms/courses/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Kelas
        </Link>
      </div>

      <CmsCourseTable courses={rows} />
    </div>
  );
}
