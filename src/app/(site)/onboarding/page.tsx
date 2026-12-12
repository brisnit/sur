import type { Metadata } from "next";
import { Onboarding } from "@/components/profile/Onboarding";

export const metadata: Metadata = { title: "Welcome" };

export default function OnboardingPage() {
  return <Onboarding />;
}
