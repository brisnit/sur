import type { Metadata } from "next";
import { ExploreMap } from "@/components/places/ExploreMap";

export const metadata: Metadata = { title: "Explore", description: "Sur cafés, public beaches and parks, and conditions along the Southern California coast." };

export default function ExplorePage() {
  return (
    <>
      <header className="container-x pb-8 pt-10 md:pt-14">
        <p className="label text-accent-text">Explore</p>
        <h1 className="display display-xl mt-2 leading-[0.8]">Coffee, then coast.</h1>
        <p className="lede mt-4 max-w-xl">Find your nearest Sur, check the conditions, and head somewhere public and beautiful. Secret spots stay secret.</p>
      </header>
      <ExploreMap />
    </>
  );
}
