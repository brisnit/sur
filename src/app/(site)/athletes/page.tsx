import type { Metadata } from "next";
import { AthleteDirectory } from "@/components/athletes/AthleteDirectory";

export const metadata: Metadata = { title: "The Sur Crew", description: "Athletes, local legends and creators — and what they drink before they go." };

export default function AthletesPage() {
  return (
    <div className="-mt-[var(--nav-h)]">
      <AthleteDirectory />
    </div>
  );
}
