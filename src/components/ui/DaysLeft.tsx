"use client";

import { useEffect, useState } from "react";
import { fmtDate } from "@/lib/format";

/** Countdown that renders a stable date on the server and a live count after mount. */
export function DaysLeft({ deadline, className = "" }: { deadline: string; className?: string }) {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    setDays(Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400_000));
  }, [deadline]);
  const label = days === null ? `Ends ${fmtDate(deadline)}` : days > 1 ? `${days} days left` : days === 1 ? "Last day" : "Closed";
  return <span className={className}>{label}</span>;
}
