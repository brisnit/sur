import type { Metadata } from "next";
import { Finder } from "@/components/shop/Finder";

export const metadata: Metadata = { title: "Find Your Ritual", description: "Six questions to find the Sur coffee that fits how you brew." };

export default function FinderPage() {
  return <Finder />;
}
