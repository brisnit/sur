import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ConsoleChrome } from "@/components/admin/ConsoleChrome";
import { roleLabels } from "@/lib/roles";
import { currentStaff } from "@/lib/server/guard";

export const metadata: Metadata = { title: { default: "Staff portal", template: "%s · Sur staff" }, robots: { index: false, follow: false } };

async function Shell({ children }: { children: React.ReactNode }) {
  const s = await currentStaff();
  if (!s) redirect("/admin/login");
  return <ConsoleChrome staff={{ role: s.role, roleLabel: roleLabels[s.role], name: s.name }}>{children}</ConsoleChrome>;
}

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" aria-busy="true" />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
