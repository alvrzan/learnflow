"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { GoogleLogoSvg, SunnyMascotSvg } from "./KindergartenIcons";

const OAUTH_ERRORS: Record<string, string> = {
  google_not_configured:
    "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET belum diisi di file .env. Isi credential Google Cloud Console untuk mengaktifkan SSO.",
  google_cancelled: "Login dengan Google dibatalkan.",
  google_invalid_state: "Sesi OAuth tidak valid atau sudah kadaluarsa. Silakan coba lagi.",
  google_token_error: "Gagal menukar authorization code dengan Google OAuth.",
  google_profile_error: "Gagal mengambil profil pengguna dari Google.",
  google_server_error: "Terjadi kendala saat menghubungkan ke Google OAuth.",
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const nextUrl = params.get("next");
  const errorParam = params.get("error");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    errorParam && OAUTH_ERRORS[errorParam] ? OAUTH_ERRORS[errorParam] : ""
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Autentikasi gagal");
        return;
      }

      if (nextUrl && nextUrl.startsWith("/")) {
        router.push(nextUrl);
      } else if (json.data.role === "ADMIN" || json.data.role === "INSTRUCTOR") {
        router.push("/cms");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  const googleHref = `/api/auth/google?mode=${mode}${
    nextUrl ? `&next=${encodeURIComponent(nextUrl)}` : ""
  }`;

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="shadow-warm rounded-3xl border-2 border-amber-200 bg-white p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-amber-300 bg-amber-100">
            <SunnyMascotSvg className="h-13 w-13" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-stone-900">
            {mode === "login" ? "Selamat Datang Kembali!" : "Yuk Gabung di LearnFlow!"}
          </h1>
          <p className="mt-1 text-xs font-semibold text-stone-500">
            {mode === "login"
              ? "Masuk untuk belajar, checkout DOKU, atau kelola CMS Studio."
              : "Daftar gratis dengan Google SSO atau email."}
          </p>
        </div>

        {/* Google OAuth SSO Button */}
        <a
          href={googleHref}
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 text-sm font-extrabold text-stone-800 shadow-sm transition hover:border-amber-300 hover:bg-amber-50"
        >
          <GoogleLogoSvg className="h-5 w-5" />
          <span>
            {mode === "login" ? "Masuk dengan Google" : "Daftar dengan Google"}
          </span>
        </a>

        <div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-stone-400">
          <div className="h-px flex-1 bg-amber-200" />
          <span>atau pakai email</span>
          <div className="h-px flex-1 bg-amber-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Andi Pratama"
                className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50/40 px-4 py-2.5 text-sm font-semibold outline-none focus:border-amber-400 focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-stone-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50/40 px-4 py-2.5 text-sm font-semibold outline-none focus:border-amber-400 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-stone-700">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50/40 px-4 py-2.5 text-sm font-semibold outline-none focus:border-amber-400 focus:bg-white"
            />
          </div>

          {error && (
            <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="shadow-bouncy flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-3 text-sm font-extrabold text-amber-950 transition hover:bg-amber-300 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Masuk Sekarang" : "Buat Akun Baru"}
          </button>
        </form>

        {mode === "login" && (
          <div className="mt-6 rounded-2xl border-2 border-amber-200 bg-amber-50/80 p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
              <ShieldCheck className="h-4 w-4" />
              Akun Demo (Klik isi cepat)
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fillDemo("admin@learnflow.id", "admin123")}
                className="rounded-xl border-2 border-amber-200 bg-white px-3 py-2 text-left text-xs transition hover:border-amber-400"
              >
                <div className="font-extrabold text-stone-900">Admin CMS</div>
                <div className="truncate font-mono text-[10px] text-stone-500">
                  admin@learnflow.id
                </div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("student@learnflow.id", "student123")}
                className="rounded-xl border-2 border-amber-200 bg-white px-3 py-2 text-left text-xs transition hover:border-amber-400"
              >
                <div className="font-extrabold text-stone-900">Siswa Demo</div>
                <div className="truncate font-mono text-[10px] text-stone-500">
                  student@learnflow.id
                </div>
              </button>
            </div>
            <button
              type="button"
              onClick={() => fillDemo("instructor@learnflow.id", "instructor123")}
              className="mt-2 w-full rounded-xl border-2 border-amber-200 bg-white px-3 py-1.5 text-left text-[11px] font-semibold transition hover:border-amber-400"
            >
              <span className="font-extrabold text-stone-900">Instruktur:</span>{" "}
              <span className="font-mono text-stone-500">
                instructor@learnflow.id / instructor123
              </span>
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-xs font-semibold text-stone-500">
          {mode === "login" ? (
            <>
              Belum punya akun?{" "}
              <Link href="/register" className="font-extrabold text-amber-700 hover:underline">
                Daftar gratis di sini
              </Link>
            </>
          ) : (
            <>
              Sudah punya akun?{" "}
              <Link href="/login" className="font-extrabold text-amber-700 hover:underline">
                Masuk di sini
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
