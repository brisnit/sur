"use client";

import { ArrowRight, Settings, Stamp } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AthleteChip } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { SubscriptionManager } from "@/components/shop/Subscribe";
import { FollowButton } from "@/components/ui/Actions";
import { athleteBySlug, memberByHandle } from "@/content/athletes";
import { clubConfig } from "@/content/club";
import { eventBySlug } from "@/content/events";
import { locationBySlug } from "@/content/places";
import { productBySlug } from "@/content/products";
import { fmtDate, fmtTime } from "@/lib/format";
import { describeSelection, money } from "@/lib/pricing";
import { balanceOf, lifetimeOf, tierFor } from "@/lib/rewards";
import { actions, allPosts, orderStage, requireMember, useDemo, useHydrated } from "@/lib/store";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "posts", label: "Posts" },
  { id: "orders", label: "Orders" },
  { id: "subscriptions", label: "Subscriptions" },
  { id: "events", label: "Events" },
  { id: "following", label: "Following" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const statusChip: Record<string, string> = {
  approved: "bg-kelp text-paper",
  pending: "bg-lowers/40",
  changes_requested: "bg-sunrise/40",
  rejected: "bg-rust/20",
  removed: "bg-ink/10",
};
const statusText: Record<string, string> = { approved: "Live", pending: "In review", changes_requested: "Changes requested", rejected: "Not approved", removed: "Removed", draft: "Draft" };

export function ProfileClient() {
  const s = useDemo();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const router = useRouter();
  const tab = (TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "overview") as Tab;
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (!s.signedIn)
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <p className="label text-accent-text">My Sur</p>
          <h1 className="display display-l mt-2">Your ritual, saved.</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted">Sign in to keep your usual, track orders, collect passport stamps and post to The Lineup.</p>
          <button type="button" className="btn btn-primary mt-8" onClick={() => requireMember("Sign in to see My Sur.", () => {})}>
            Sign in
          </button>
        </div>
      </div>
    );

  const balance = balanceOf(s.ledger);
  const { current, next, progress } = tierFor(lifetimeOf(s.ledger));
  const posts = s.myPosts.map((p) => allPosts(s).find((x) => x.id === p.id)!).filter(Boolean);
  const fav = s.favorites[0];
  const upcoming = s.registrations.map((r) => ({ r, e: eventBySlug(r.eventSlug) })).filter((x) => x.e);

  return (
    <div className="pb-16">
      <header className="theme-ink">
        <div className="container-x flex flex-wrap items-end gap-6 pb-8 pt-10 md:pt-14">
          <Photo id={s.profile.avatar} alt="" className="h-24 w-24 shrink-0 rounded-full ring-4 ring-sunrise md:h-32 md:w-32" sizes="128px" />
          <div className="min-w-0 flex-1">
            <p className="label text-sunrise">{current.name} · Ritual Club</p>
            <h1 className="display display-l leading-[0.85]">{s.profile.name}</h1>
            <p className="label mt-1 text-paper/70">
              @{s.profile.handle} · {s.profile.hometown}
              {s.profile.isMinor && " · Under-18 protections on"}
            </p>
            <p className="mt-2 max-w-lg text-paper/80">{s.profile.bio}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/profile/settings" className="btn btn-light btn-sm">
              <Settings className="h-4 w-4" /> Settings
            </Link>
          </div>
        </div>
        <div className="container-x grid grid-cols-3 gap-px border-t border-paper/15 md:grid-cols-5">
          <Stat k="Points" v={balance.toLocaleString()} href="/club" />
          <Stat k="Stamps" v={String(s.stamps.length)} href="/club#passport" />
          <Stat k="Posts" v={String(posts.length)} href="/profile?tab=posts" />
          <Stat k="Orders" v={String(s.orders.length + s.shopOrders.length)} href="/profile?tab=orders" className="hidden md:block" />
          <Stat k="Following" v={String(s.follows.length)} href="/profile?tab=following" className="hidden md:block" />
        </div>
      </header>

      <nav aria-label="Profile sections" className="sticky top-[var(--nav-h)] z-20 border-b rule bg-[var(--bg)]/95 backdrop-blur">
        <ul className="container-x scrollbar-none flex gap-6 overflow-x-auto">
          {TABS.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => router.replace(t.id === "overview" ? "/profile" : `/profile?tab=${t.id}`, { scroll: false })} aria-current={tab === t.id ? "page" : undefined} className={`label-lg relative whitespace-nowrap py-4 ${tab === t.id ? "" : "text-muted hover:text-[var(--fg)]"}`}>
                {t.label}
                {tab === t.id && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sunrise" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="pt-8">
        {tab === "overview" && (
          <div className="container-x grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card title="Ritual Club" href="/club" cta="Open your card">
              <p className="numeral text-5xl">{balance.toLocaleString()}</p>
              <p className="text-sm text-muted">points to spend</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={next ? `Progress to ${next.name}` : "Top tier"}>
                <div className="h-full rounded-full bg-sunrise" style={{ width: `${progress * 100}%` }} />
              </div>
              <p className="mt-2 text-sm">{next ? `${(next.min - lifetimeOf(s.ledger)).toLocaleString()} lifetime points to ${next.name}` : `You're a ${current.name}.`}</p>
              <p className="mt-1 text-xs text-muted">Rates and tiers are proposed — status: {clubConfig.status}.</p>
            </Card>
            <Card title="Your usual" href="/order?customize=usual" cta="Customize">
              {fav ? (
                <>
                  <p className="display text-3xl leading-none">{describeSelection(fav.selection).label}</p>
                  <p className="mt-1 text-sm text-muted">{describeSelection(fav.selection).detail}</p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm mt-4"
                    onClick={() => {
                      actions.addDrink(fav.selection, { silent: true });
                      router.push("/order/checkout");
                    }}
                  >
                    Order again
                  </button>
                </>
              ) : (
                <p className="text-muted">Save a favorite from the menu to reorder in one tap.</p>
              )}
            </Card>
            <Card title="Coming up" href="/events" cta="All events">
              {upcoming.length ? (
                <ul className="space-y-3">
                  {upcoming.slice(0, 3).map(({ r, e }) => (
                    <li key={r.eventSlug}>
                      <Link href={`/events/${e!.slug}`} className="block hover:underline">
                        <span className="font-semibold">{e!.title}</span>
                        <span className="block text-sm text-muted">
                          {fmtDate(e!.start, { weekday: "short", month: "short", day: "numeric" })} · {r.status === "waitlist" ? "Waitlist" : r.checkedIn ? "Checked in" : "Going"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No RSVPs yet.</p>
              )}
            </Card>
          </div>
        )}

        {tab === "posts" && (
          <div className="container-x">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-muted">Only you see posts that are still in review.</p>
              <Link href="/lineup/drop" className="btn btn-primary btn-sm">
                Drop a session
              </Link>
            </div>
            {posts.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {posts.map((p) => (
                  <li key={p.id}>
                    <Link href={`/lineup/post/${p.id}`} className="flex items-center gap-4 py-3 hover:bg-ink/[0.03]">
                      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-surface-2">
                        {p.localImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.localImage} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <Photo id={p.media[0]} alt="" className="absolute inset-0" sizes="64px" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{p.caption}</span>
                        <span className="text-sm text-muted">{fmtDate(p.createdAt, { month: "short", day: "numeric" })} · {p.visibility}</span>
                      </span>
                      <span className={`label shrink-0 rounded-full px-2 py-1 ${statusChip[p.status] ?? ""}`}>{statusText[p.status]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">You haven&apos;t posted yet.</p>
            )}
          </div>
        )}

        {tab === "orders" && (
          <div className="container-x grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="cafe-orders">
              <h2 id="cafe-orders" className="label-lg mb-3">
                Café orders
              </h2>
              <ul className="divide-y divide-line border-y border-line">
                {s.orders.map((o) => {
                  const st = now ? orderStage(o, s.completedOrders, now) : o.status;
                  return (
                    <li key={o.id}>
                      <Link href={`/order/track/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-ink/[0.03]">
                        <span className="min-w-0">
                          <span className="block font-semibold">
                            {o.number} · {locationBySlug(o.location)?.shortName}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {fmtDate(o.placedAt, { month: "short", day: "numeric" })} {fmtTime(o.placedAt)} · {o.lines.map((l) => l.label).join(", ")}
                          </span>
                        </span>
                        <span className="text-right">
                          <span className="block tabular-nums">{money(o.total)}</span>
                          <span className="label text-[10px] text-muted">{st.replace(/_/g, " ")}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section aria-labelledby="shop-orders">
              <h2 id="shop-orders" className="label-lg mb-3">
                Shipped orders · Sur Supply
              </h2>
              {s.shopOrders.length ? (
                <ul className="divide-y divide-line border-y border-line">
                  {s.shopOrders.map((o) => (
                    <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block font-semibold">{o.number}</span>
                        <span className="block truncate text-sm text-muted">
                          {fmtDate(o.placedAt, { month: "short", day: "numeric" })} · {o.lines.map((l) => productBySlug(l.productSlug)?.title).join(", ")}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block tabular-nums">{money(o.total)}</span>
                        <span className="label text-[10px] text-muted">Sandbox</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">
                  No shipped orders yet. <Link href="/shop" className="underline">Visit Sur Supply</Link>.
                </p>
              )}
            </section>
          </div>
        )}

        {tab === "subscriptions" && <SubscriptionManager />}

        {tab === "events" && (
          <div className="container-x">
            {upcoming.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {upcoming.map(({ r, e }) => (
                  <li key={r.eventSlug} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <Link href={`/events/${e!.slug}`} className="min-w-0 hover:underline">
                      <span className="block font-semibold">{e!.title}</span>
                      <span className="text-sm text-muted">
                        {fmtDate(e!.start, { weekday: "short", month: "short", day: "numeric" })} · {fmtTime(e!.start)} · {e!.venue}
                      </span>
                    </Link>
                    <span className="flex items-center gap-2">
                      <span className={`label rounded-full px-2 py-1 ${r.status === "waitlist" ? "bg-lowers/40" : "bg-kelp text-paper"}`}>{r.checkedIn ? "Checked in" : r.status === "waitlist" ? "Waitlist" : "Going"}</span>
                      {!r.checkedIn && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.cancelRegistration(r.eventSlug)}>
                          Cancel RSVP
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">
                No RSVPs. <Link href="/events" className="underline">Find something to show up for</Link>.
              </p>
            )}
          </div>
        )}

        {tab === "following" && (
          <div className="container-x">
            {s.follows.length ? (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {s.follows.map((f) => {
                  const [type, key] = f.split(":");
                  const a = type === "athlete" ? athleteBySlug(key) : undefined;
                  const m = type === "member" ? memberByHandle(key) : undefined;
                  return (
                    <li key={f} className="flex items-center justify-between gap-3 rounded-sm border border-line-strong p-3">
                      {a ? (
                        <AthleteChip slug={a.slug} />
                      ) : m ? (
                        <span className="flex items-center gap-3">
                          <Photo id={m.avatar} alt="" className="h-11 w-11 rounded-full" sizes="44px" />
                          <span>
                            <span className="block font-semibold">{m.name}</span>
                            <span className="label text-muted">@{m.handle}</span>
                          </span>
                        </span>
                      ) : (
                        <span>{key}</span>
                      )}
                      <FollowButton followKey={f} name={a?.name ?? m?.name ?? key} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-muted">Not following anyone yet.</p>
            )}
          </div>
        )}
      </div>

      <div className="container-x mt-12 grid gap-3 sm:grid-cols-3">
        <QuickLink href="/saved" label="Saved" sub={`${s.saved.length} items`} />
        <QuickLink href="/notifications" label="Notifications" sub={`${s.notifications.filter((n) => !n.read).length} unread`} />
        <QuickLink href="/club#passport" label="Passport" sub={`${s.stamps.length} stamps`} icon />
      </div>
    </div>
  );
}

function Stat({ k, v, href, className = "" }: { k: string; v: string; href: string; className?: string }) {
  return (
    <Link href={href} className={`block py-4 hover:bg-paper/5 ${className}`}>
      <span className="numeral block text-3xl">{v}</span>
      <span className="label text-paper/60">{k}</span>
    </Link>
  );
}

function Card({ title, href, cta, children }: { title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col rounded-sm border border-line-strong bg-paper p-5">
      <h2 className="label mb-3 text-muted">{title}</h2>
      <div className="flex-1">{children}</div>
      <Link href={href} className="label link-u mt-5 inline-flex items-center gap-1 self-start">
        {cta} <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}

function QuickLink({ href, label, sub, icon }: { href: string; label: string; sub: string; icon?: boolean }) {
  return (
    <Link href={href} className="flex items-center justify-between rounded-sm border border-line-strong p-4 hover:border-ink">
      <span>
        <span className="display block text-2xl leading-none">{label}</span>
        <span className="text-sm text-muted">{sub}</span>
      </span>
      {icon ? <Stamp className="h-5 w-5" aria-hidden /> : <ArrowRight className="h-5 w-5" aria-hidden />}
    </Link>
  );
}
