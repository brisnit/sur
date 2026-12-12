import type { Metadata } from "next";
import { Suspense } from "react";
import { DropWizard } from "@/components/community/DropWizard";

export const metadata: Metadata = { title: "Drop a session", description: "Share a session with The Lineup." };

export default function DropPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
      <DropWizard />
    </Suspense>
  );
}
