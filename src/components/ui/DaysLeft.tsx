"use client";

import { useNow } from "@/lib/clock";
import { fmtDate } from "@/lib/format";

/** Countdown that renders a stable date on the server and a live count after mount. */
export function DaysLeft({ deadline, className = "" }: { deadline: string; className?: string }) {
  const now = useNow();
  const days = now === null ? null : Math.ceil((new Date(deadline).getTime() - now) / 86400_000);
  const label = days === null ? `Ends ${fmtDate(deadline)}` : days > 1 ? `${days} days left` : days === 1 ? "Last day" : "Closed";
  return <span className={className}>{label}</span>;
}
