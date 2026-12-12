import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderMenu } from "@/components/order/OrderMenu";

export const metadata: Metadata = { title: "Order", description: "Order ahead for pickup, schedule for later or get it delivered from Sur Coffee cafés." };

function OrderFallback() {
  return (
    <div aria-busy="true" aria-label="Loading menu">
      <div className="h-[320px] bg-espresso" />
      <div className="container-x space-y-4 py-10">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="skeleton h-20 w-20 rounded-sm" />
            <div className="flex-1 space-y-2 pt-2">
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="skeleton h-3 w-2/3 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<OrderFallback />}>
      <OrderMenu />
    </Suspense>
  );
}
