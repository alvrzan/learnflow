import { CategoryManager } from "@/components/CategoryManager";
import { requirePageRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CmsCategoriesPage() {
  const user = await requirePageRole(["ADMIN", "INSTRUCTOR"]);
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { courses: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          CMS Taxonomy
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Manajemen Kategori
        </h1>
      </div>

      <CategoryManager
        isAdmin={user.role === "ADMIN"}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          color: c.color,
          courseCount: c._count.courses,
        }))}
      />
    </div>
  );
}
