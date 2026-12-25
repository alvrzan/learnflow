import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Receipt,
  Workflow,
} from "lucide-react";
import { SunnyMascotSvg } from "@/components/KindergartenIcons";
import { LogoutButton } from "@/components/LogoutButton";
import { requirePageRole } from "@/lib/auth";

export default async function CmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageRole(["ADMIN", "INSTRUCTOR"], "/dashboard");

  const navItems = [
    { href: "/cms", label: "Overview", icon: LayoutDashboard },
    { href: "/cms/courses", label: "Kelola Kelas", icon: BookOpen },
    { href: "/cms/categories", label: "Kategori", icon: FolderKanban },
    { href: "/cms/orders", label: "Transaksi DOKU", icon: Receipt },
    { href: "/cms/automation", label: "Automasi n8n", icon: Workflow },
    { href: "/cms/integrations", label: "API & SSO", icon: Globe },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5] lg:flex-row">
      {/* Warm Sunny Sidebar */}
      <aside className="w-full border-b-2 border-amber-300 bg-gradient-to-b from-amber-100 via-yellow-50 to-amber-50 text-stone-800 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r-2 lg:border-b-0">
        <div className="flex h-18 items-center justify-between border-b-2 border-amber-200 px-5">
          <Link href="/cms" className="flex items-center gap-2.5">
            <SunnyMascotSvg className="h-9 w-9" />
            <div className="leading-tight">
              <span className="font-display block text-base font-bold text-stone-900">
                LearnFlow
              </span>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                CMS Studio
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto p-3 lg:flex-col lg:space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-stone-700 transition hover:bg-amber-200/80 hover:text-amber-950"
            >
              <item.icon className="h-4 w-4 text-amber-700" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden border-t-2 border-amber-200 p-4 lg:mt-auto lg:block">
          <div className="rounded-2xl border-2 border-amber-200 bg-white p-3 text-xs shadow-sm">
            <div className="font-extrabold text-stone-900">{user.name}</div>
            <div className="truncate text-[11px] font-semibold text-stone-500">
              {user.email}
            </div>
            <span className="mt-1.5 inline-block rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-950">
              {user.role}
            </span>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-amber-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat Website
            </Link>
            <LogoutButton compact />
          </div>
        </div>
      </aside>

      <div className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
