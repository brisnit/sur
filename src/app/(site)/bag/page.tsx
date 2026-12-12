import type { Metadata } from "next";
import { Bag } from "@/components/shop/Bag";

export const metadata: Metadata = { title: "Your bag", description: "Sur Supply bag and checkout." };

export default function BagPage() {
  return <Bag />;
}
