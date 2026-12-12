import { Immersive } from "@/components/shell/AppShell";
import type { Metadata } from "next";
import { ContinueWatching, FilmBrowser, SeriesRail, ShortsTeaser, WatchHero } from "@/components/watch/WatchLanding";

export const metadata: Metadata = { title: "Sur TV", description: "Original adventure films, series and short clips from Sur." };

export default function WatchPage() {
  return (
    <>
      <Immersive />
      <WatchHero />
      <ContinueWatching />
      <SeriesRail />
      <ShortsTeaser />
      <div className="pt-16 md:pt-24">
        <FilmBrowser />
      </div>
    </>
  );
}
