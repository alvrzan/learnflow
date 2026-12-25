import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { CourseForm } from "@/components/CourseForm";
import { CurriculumBuilder } from "@/components/CurriculumBuilder";
import { listCategoriesWithCounts } from "@/modules/catalog/service";
import { getCmsCourseById } from "@/modules/cms/service";

export const dynamic = "force-dynamic";

export default async function EditCmsCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let course;
  try {
    course = await getCmsCourseById(id);
  } catch {
    notFound();
  }

  const categories = await listCategoriesWithCounts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/cms/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Daftar Kelas
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Edit Kelas &amp; Kurikulum
          </h1>
          <p className="text-xs text-slate-500">{course.title}</p>
        </div>

        <Link
          href={`/courses/${course.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Preview Halaman Publik
        </Link>
      </div>

      <CourseForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          id: course.id,
          title: course.title,
          summary: course.summary,
          description: course.description,
          priceIdr: course.priceIdr,
          level: course.level,
          status: course.status,
          categoryId: course.categoryId,
          thumbnailUrl: course.thumbnailUrl,
          topicKeyword: course.topicKeyword,
          durationLabel: course.durationLabel,
          featured: course.featured,
        }}
      />

      <CurriculumBuilder courseId={course.id} modules={course.modules} />
    </div>
  );
}
