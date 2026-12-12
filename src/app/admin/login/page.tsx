import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { demoPasscode, isDemoMode } from "@/lib/server/session";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false, follow: false } };

export default function AdminLogin() {
  const demo = isDemoMode();
  return (
    <main id="main" className="grid min-h-dvh bg-espresso text-paper lg:grid-cols-2">
      <section className="flex flex-col justify-between p-6 md:p-12">
        <Link href="/" className="label text-paper/70 hover:text-paper">
          ← Back to Sur
        </Link>
        <div className="py-12">
          <p className="label text-sunrise">Staff portal</p>
          <h1 className="display mt-3 text-7xl leading-[0.85] md:text-8xl">
            Keep the
            <br />
            lineup clean.
          </h1>
          <p className="mt-6 max-w-md text-paper/75">Moderation, events, cafés, rewards and campaigns. Every action is permission-checked on the server and written to the audit log.</p>
        </div>
        <p className="text-xs text-paper/50">Concept demonstration. Not affiliated with any athlete shown.</p>
      </section>
      <section className="flex items-center bg-paper p-6 text-ink md:p-12">
        <div className="mx-auto w-full max-w-md">
          {demo ? (
            <p className="mb-6 rounded-sm border border-line-strong bg-sunrise/30 p-4 text-sm">
              <strong>Demo mode.</strong> Passcode: <code className="rounded bg-paper px-1.5 py-0.5 font-mono">{demoPasscode()}</code>. Pick any role to see how permissions change what you can do.
            </p>
          ) : (
            <p className="mb-6 rounded-sm border border-line-strong p-4 text-sm">Staff sign-in uses your Sur account. See docs/admin-guide.md.</p>
          )}
          <Suspense fallback={<div className="h-80" aria-busy="true" />}>
            <LoginForm demo={demo} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
