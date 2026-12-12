import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderTracker } from "@/components/order/OrderTracker";

export const metadata: Metadata = { title: "Order status" };

async function TrackBody({ params }: { params: PageProps<"/order/track/[id]">["params"] }) {
  const { id } = await params;
  return <OrderTracker id={id} />;
}

export default function TrackPage({ params }: PageProps<"/order/track/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-espresso" aria-busy="true" />}>
      <TrackBody params={params} />
    </Suspense>
  );
}
