import type { Metadata } from "next";
import { SubscriptionBuilder, SubscriptionManager } from "@/components/shop/Subscribe";

export const metadata: Metadata = { title: "Subscriptions", description: "Build a Sur Coffee subscription. Skip, swap or pause anytime." };

export default function SubscribePage() {
  return (
    <>
      <header className="theme-ink">
        <div className="container-x py-12 md:py-16">
          <p className="label text-seafoam">Subscriptions · Roaster&apos;s Club</p>
          <h1 className="display display-xl mt-3 leading-[0.8]">Never run out.</h1>
          <p className="lede mt-4 max-w-xl text-paper/80">Fresh-roasted coffee on your rhythm. The Roaster&apos;s Club rotates a new limited direct-trade coffee every shipment.</p>
        </div>
      </header>
      <div className="pt-10">
        <SubscriptionManager />
      </div>
      <SubscriptionBuilder />
    </>
  );
}
