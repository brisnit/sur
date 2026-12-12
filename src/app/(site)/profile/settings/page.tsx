import type { Metadata } from "next";
import { SettingsClient } from "@/components/profile/SettingsClient";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <SettingsClient />;
}
