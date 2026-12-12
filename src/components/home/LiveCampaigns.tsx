"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { campaigns } from "@/lib/admin-ops";
import { useDemo, useHydrated } from "@/lib/store";

/** Home banners switched on by staff in /admin/campaigns. Renders nothing until one is live. */
export function LiveCampaigns() {
  const s = useDemo();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const live = campaigns.filter((c) => c.channel === "home banner" && s.ops.campaignsLive.includes(c.id));
  if (!live.length) return null;
  return (
    <aside aria-label="Announcements" className="bg-sunrise text-espresso">
      {live.map((c) => (
        <Link key={c.id} href={c.href} className="container-x group flex flex-wrap items-center justify-between gap-3 py-4">
          <span>
            <strong className="display mr-3 text-2xl leading-none">{c.title}</strong>
            <span className="text-sm">{c.body}</span>
          </span>
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      ))}
    </aside>
  );
}
