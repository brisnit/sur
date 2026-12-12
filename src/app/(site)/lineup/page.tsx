import type { Metadata } from "next";
import { Suspense } from "react";
import { LineupFeed } from "@/components/community/LineupFeed";

export const metadata: Metadata = { title: "The Lineup", description: "Community sessions, rituals and challenges from the Sur crew." };

export default function LineupPage() {
  return (
    <Suspense fallback={<div className="container-x min-h-[80vh] py-12" aria-busy="true" />}>
      <LineupFeed />
    </Suspense>
  );
}
