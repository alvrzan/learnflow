import Link from "next/link";
import { BookOpen, LayoutDashboard } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SunnyMascotSvg } from "./KindergartenIcons";
import { LogoutButton } from "./LogoutButton";

export async function Navbar() {
  const user = await getCurrentUser();
  const canAccessCms = user && (user.role === "ADMIN" || user.role === "INSTRUCTOR");

  return (
    <header className="sticky top-0 z-40 border-b-2 border-amber-200/80 bg-[#fffdf5]/92 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-100 shadow-sm transition group-hover:rotate-6">
              <SunnyMascotSvg className="h-9 w-9" />
            </span>
            <div className="leading-tight">
              <span className="font-display block text-lg font-bold tracking-tight text-stone-900">
                LearnFlow
              </span>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-amber-600">
                Sunny LMS &amp; CMS
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-bold text-stone-600 md:flex">
            <Link
              href="/courses"
              className="rounded-full px-3 py-1.5 transition hover:bg-amber-100 hover:text-amber-800"
            >
              Katalog Kelas
            </Link>
            <Link
              href="/#architecture"
              className="rounded-full px-3 py-1.5 transition hover:bg-amber-100 hover:text-amber-800"
            >
              Fitur &amp; Arsitektur
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full px-3 py-1.5 transition hover:bg-amber-100 hover:text-amber-800"
            >
              Ruang Belajar
            </Link>
            {canAccessCms && (
              <Link
                href="/cms"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-amber-100 px-3.5 py-1 text-amber-900 transition hover:bg-amber-200"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                CMS Studio
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href={canAccessCms ? "/cms" : "/dashboard"}
                className="hidden items-center gap-2 rounded-full border-2 border-amber-200 bg-white px-3.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-amber-50 sm:inline-flex"
              >
                <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                <span>{user.name}</span>
                <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                  {user.role}
                </span>
              </Link>
              <LogoutButton compact />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border-2 border-amber-200 bg-white px-4 py-2 text-sm font-bold text-stone-700 transition hover:bg-amber-50"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="shadow-bouncy rounded-full bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300"
              >
                Daftar Gratis
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
