import type { Metadata } from "next";
import { ClubClient } from "@/components/club/ClubClient";
import { Immersive } from "@/components/shell/AppShell";

export const metadata: Metadata = { title: "The Ritual Club", description: "Points, passport stamps and rewards at Sur Coffee. Proposed program." };

export default function ClubPage() {
  return (
    <>
      <Immersive />
      <div className="pt-[var(--nav-h)] bg-espresso" aria-hidden />
      <ClubClient />
    </>
  );
}
