import type { Metadata } from "next";
import { Suspense } from "react";
import { ModerationQueue } from "@/components/admin/ModerationQueue";
import { Guard } from "@/lib/server/guard";

export const metadata: Metadata = { title: "Moderation" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-ink/5" aria-busy="true" />}>
      <Guard permission="community.moderate">
        <ModerationQueue />
      </Guard>
    </Suspense>
  );
}
