import Link from "next/link";
import { CoursePlayer } from "@/components/CoursePlayer";
import { Navbar } from "@/components/Navbar";
import { requirePageUser } from "@/lib/auth";
import { getLearningWorkspace } from "@/modules/enrollments/service";

export const dynamic = "force-dynamic";

export default async function LearnCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await requirePageUser("/login");
  const { slug } = await params;

  let workspace;
  try {
    workspace = await getLearningWorkspace(user.id, slug);
  } catch {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 text-center">
          <h1 className="text-xl font-extrabold text-slate-900">
            Akses Kelas Terkunci
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Anda belum terdaftar di kelas ini. Silakan daftar atau selesaikan checkout terlebih
            dahulu.
          </p>
          <Link
            href={`/courses/${slug}`}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Lihat Detail Kelas
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <CoursePlayer
        courseId={workspace.course.id}
        courseTitle={workspace.course.title}
        modules={workspace.course.modules}
        initialCompletedIds={workspace.completedLessonIds}
        initialProgress={workspace.enrollment.progressPercent}
        initialCertificateCode={workspace.certificate?.certificateCode || null}
      />
    </div>
  );
}
