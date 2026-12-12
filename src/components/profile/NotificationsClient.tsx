"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { relative } from "@/lib/format";
import { actions, useDemo, useHydrated } from "@/lib/store";

export function NotificationsClient() {
  const s = useDemo();
  const hydrated = useHydrated();
  // Remember which were unread when the page opened, then mark everything read.
  const [unread, setUnread] = useState<Set<string> | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!hydrated || unread) return;
    /* eslint-disable react-hooks/set-state-in-effect -- snapshot what was unread on arrival, then mark all read in the store */
    setNow(Date.now());
    setUnread(new Set(s.notifications.filter((n) => !n.read).map((n) => n.id)));
    /* eslint-enable react-hooks/set-state-in-effect */
    actions.markNotificationsRead();
  }, [hydrated, unread, s.notifications]);

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />;
  return (
    <div className="container-x max-w-3xl pb-20 pt-10">
      <div className="flex items-end justify-between">
        <h1 className="display display-l">Notifications</h1>
        <Link href="/profile/settings" className="label link-u">
          Preferences
        </Link>
      </div>
      {s.notifications.length ? (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {s.notifications.map((n) => {
            const isNew = unread?.has(n.id);
            return (
              <li key={n.id}>
                <Link href={n.href} className={`flex gap-4 py-4 hover:bg-ink/[0.03] ${isNew ? "" : "opacity-80"}`}>
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${isNew ? "bg-sunrise" : "bg-transparent"}`} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {n.title}
                      {isNew && <span className="sr-only"> (new)</span>}
                    </span>
                    <span className="block text-sm text-muted">{n.body}</span>
                  </span>
                  <span className="label shrink-0 text-[10px] text-muted">{now ? relative(n.at, now) : ""}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-10 text-center text-muted">
          <Bell className="mx-auto h-8 w-8" aria-hidden />
          <p className="mt-3">You&apos;re all caught up.</p>
        </div>
      )}
    </div>
  );
}
