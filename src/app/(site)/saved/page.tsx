import type { Metadata } from "next";
import { SavedClient } from "@/components/profile/SavedClient";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return <SavedClient />;
}
