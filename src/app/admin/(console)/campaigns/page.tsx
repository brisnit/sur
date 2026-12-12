import type { Metadata } from "next";
import { Suspense } from "react";
import { CampaignsAdmin } from "@/components/admin/Panels";
import { Guard } from "@/lib/server/guard";

export const metadata: Metadata = { title: "Campaigns" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-ink/5" aria-busy="true" />}>
      <Guard permission="campaigns.manage">
        <CampaignsAdmin />
      </Guard>
    </Suspense>
  );
}
