import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { CrayonPencilSvg, SmilingCloudSvg } from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-playful-dots">
      <Navbar />
      <main className="relative flex flex-1 items-center justify-center px-4 py-12">
        <SmilingCloudSvg className="pointer-events-none fixed top-24 right-12 hidden h-16 w-28 opacity-90 lg:block" />
        <CrayonPencilSvg className="pointer-events-none fixed bottom-12 left-12 hidden h-16 w-16 opacity-90 lg:block" />
        <Suspense fallback={<div className="h-96 w-full max-w-md rounded-3xl bg-amber-100 animate-pulse" />}>
          <AuthForm mode="register" />
        </Suspense>
      </main>
    </div>
  );
}
