import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileClient } from "@/components/profile/ProfileClient";

export const metadata: Metadata = { title: "My Sur" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
      <ProfileClient />
    </Suspense>
  );
}
