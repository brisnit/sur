import type { Metadata } from "next";
import { Suspense } from "react";
import { ShortsFeed } from "@/components/watch/ShortsFeed";

export const metadata: Metadata = { title: "Shorts · Sur TV" };

export default function ShortsPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-black" aria-busy="true" />}>
      <ShortsFeed />
    </Suspense>
  );
}
