import type { Metadata } from "next";
import { Suspense } from "react";
import { AuditLog } from "@/components/admin/Panels";
import { Guard } from "@/lib/server/guard";

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-ink/5" aria-busy="true" />}>
      <Guard permission="audit.read">
        <AuditLog />
      </Guard>
    </Suspense>
  );
}
