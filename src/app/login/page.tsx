import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { RainbowArchSvg, SmilingCloudSvg } from "@/components/KindergartenIcons";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-playful-dots">
      <Navbar />
      <main className="relative flex flex-1 items-center justify-center px-4 py-12">
        <SmilingCloudSvg className="pointer-events-none fixed top-24 left-10 hidden h-16 w-28 opacity-90 lg:block" />
        <RainbowArchSvg className="pointer-events-none fixed right-10 bottom-10 hidden h-20 w-36 opacity-90 lg:block" />
        <Suspense fallback={<div className="h-96 w-full max-w-md rounded-3xl bg-amber-100 animate-pulse" />}>
          <AuthForm mode="login" />
        </Suspense>
      </main>
    </div>
  );
}
