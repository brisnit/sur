import type { Metadata } from "next";
import { Checkout } from "@/components/order/Checkout";

export const metadata: Metadata = { title: "Checkout", description: "Review your Sur Coffee order." };

export default function CheckoutPage() {
  return <Checkout />;
}
