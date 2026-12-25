import Link from "next/link";
import { RainbowArchSvg, SunnyMascotSvg } from "./KindergartenIcons";

export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-amber-200 bg-amber-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <SunnyMascotSvg className="h-10 w-10" />
              <div>
                <span className="font-display block text-lg font-bold text-stone-900">
                  LearnFlow Sunny LMS
                </span>
                <span className="block text-[11px] font-bold text-amber-700">
                  Ruang Belajar Hangat, Ceria &amp; Terintegrasi
                </span>
              </div>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
              Platform Learning Management System &amp; CMS modern berbasis Next.js App Router,
              Prisma ORM, Google OAuth SSO, Payment Gateway DOKU Sandbox, API eksternal, dan
              otomasi webhook n8n.
            </p>
            <RainbowArchSvg className="mt-4 h-12 w-24 opacity-90" />
          </div>
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wide text-amber-900">
              Jelajahi
            </h4>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-stone-600">
              <li>
                <Link href="/courses" className="hover:text-amber-700">
                  Katalog Kelas
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-amber-700">
                  Ruang Belajar Siswa
                </Link>
              </li>
              <li>
                <Link href="/cms" className="hover:text-amber-700">
                  CMS Studio Admin
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wide text-amber-900">
              Integrasi Utama
            </h4>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-stone-600">
              <li>Google OAuth 2.0 SSO</li>
              <li>DOKU Checkout Sandbox</li>
              <li>n8n Webhook Automation</li>
              <li>Frankfurter &amp; Open Library API</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-amber-200/80 pt-6 text-xs font-semibold text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} LearnFlow Sunny LMS. Technical Test Project.</p>
          <p>Next.js · Prisma · Google OAuth · DOKU Sandbox · n8n</p>
        </div>
      </div>
    </footer>
  );
}
