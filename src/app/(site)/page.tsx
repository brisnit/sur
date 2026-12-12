import { Immersive } from "@/components/shell/AppShell";
import { Hero } from "@/components/home/Hero";
import { LiveCampaigns } from "@/components/home/LiveCampaigns";
import { MorningRitual } from "@/components/home/MorningRitual";
import {
  ApparelDrops,
  BehindTheRoast,
  Challenges,
  CoffeeOfWeek,
  CommunitySpotlight,
  ExploreBySport,
  FeaturedCafe,
  FeaturedFilm,
  ForYou,
  Journal,
  LatestLineup,
  Marquee,
  MeetAthletes,
  Trending,
  UpcomingEvents,
} from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Immersive />
      <Hero />
      <LiveCampaigns />
      <MorningRitual />
      <FeaturedFilm />
      <Trending />
      <Marquee />
      <MeetAthletes />
      <LatestLineup />
      <CoffeeOfWeek />
      <UpcomingEvents />
      <Challenges />
      <FeaturedCafe />
      <ApparelDrops />
      <BehindTheRoast />
      <Journal />
      <CommunitySpotlight />
      <ExploreBySport />
      <ForYou />
    </>
  );
}
