"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { athletes, members } from "@/content/athletes";
import { clubConfig, rewardsCatalog } from "@/content/club";
import { events } from "@/content/events";
import { photo } from "@/content/media";
import { locations } from "@/content/places";
import { stories } from "@/content/stories";
import { videos } from "@/content/watch";
import { campaigns } from "@/lib/admin-ops";
import { fmtDate, fmtTime, relative } from "@/lib/format";
import { openStatus } from "@/lib/hours";
import { can, roleLabels, rolePermissions, type Permission } from "@/lib/roles";
import { useNow } from "@/lib/clock";
import { allPosts, useDemo, useHydrated } from "@/lib/store";
import type { Role } from "@/lib/types";
import { moderate, runOp } from "./api";
import { AdminHead, useStaff } from "./ConsoleChrome";

function Switch({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-40 ${on ? "bg-kelp" : "bg-ink/20"}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-paper shadow transition-transform ${on ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

function Loading() {
  return <div className="h-64 animate-pulse rounded-sm bg-ink/5" aria-busy="true" />;
}

function useBusy() {
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    await fn();
    setBusy(null);
  };
  return [busy, run] as const;
}

// ————— Overview —————
export function Overview() {
  const s = useDemo();
  const hydrated = useHydrated();
  const staff = useStaff();
  const now = useNow();
  if (!hydrated || !now) return <Loading />;
  const counts = { pending: allPosts(s).filter((p) => p.status === "pending").length };
  const openReports = s.reports.filter((r) => r.status === "open").length;
  const nearlyFull = events.filter((e) => e.registered / e.capacity >= 0.85 && new Date(e.start).getTime() > now).length;
  const paused = s.ops.orderingPaused.length;
  const tiles: { label: string; value: number; href: string; p: Permission; hint: string }[] = [
    { label: "Posts to review", value: counts.pending, href: "/admin/moderation", p: "community.moderate", hint: "Pending approval" },
    { label: "Open reports", value: openReports, href: "/admin/reports", p: "community.moderate", hint: "From members" },
    { label: "Events near capacity", value: nearlyFull, href: "/admin/events", p: "events.manage", hint: "85% or more" },
    { label: "Cafés paused", value: paused, href: "/admin/cafes", p: "cafes.edit", hint: "Mobile ordering off" },
    { label: "Live campaigns", value: s.ops.campaignsLive.length, href: "/admin/campaigns", p: "campaigns.manage", hint: "Of " + campaigns.length },
  ];
  const visible = tiles.filter((t) => can(staff.role, t.p));
  return (
    <>
      <AdminHead kicker={`Morning, ${staff.name}`} title="Overview" />
      <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-5">
        {visible.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="group block h-full rounded-sm border border-line-strong bg-paper p-4 transition-colors hover:border-ink md:p-5">
              <p className="label text-muted">{t.label}</p>
              <p className="numeral mt-2 text-5xl md:text-6xl">{t.value}</p>
              <p className="mt-1 flex items-center justify-between text-sm text-muted">
                {t.hint} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="label-lg mb-3">What your role can do</h2>
          <ul className="flex flex-wrap gap-2">
            {rolePermissions[staff.role].map((p) => (
              <li key={p} className="label rounded-full bg-ink/5 px-3 py-1.5">
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">Menu items and buttons follow this list, and every write is checked again on the server.</p>
        </div>
        {can(staff.role, "audit.read") && (
          <div>
            <h2 className="label-lg mb-3">Recent activity</h2>
            <AuditList limit={6} />
          </div>
        )}
      </section>
    </>
  );
}

// ————— Reports —————
export function ReportsList() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [busy, run] = useBusy();
  const [notes, setNotes] = useState<Record<string, string>>({});
  if (!hydrated) return <Loading />;
  const posts = allPosts(s);
  const open = s.reports.filter((r) => r.status === "open");
  const resolved = s.reports.filter((r) => r.status === "resolved");
  return (
    <>
      <AdminHead kicker="Community" title="Reports">
        <p className="max-w-sm text-sm text-muted">Reports filed by members from any post. Resolve with a note, or remove the post if it breaks the guidelines.</p>
      </AdminHead>
      {open.length === 0 ? (
        <p className="rounded-sm border border-dashed border-line-strong p-10 text-center text-muted">No open reports. Members can report a post from its ••• menu in the Lineup.</p>
      ) : (
        <ul className="space-y-4">
          {open.map((r) => {
            const p = posts.find((x) => x.id === r.postId);
            return (
              <li key={r.id} className="rounded-sm border border-line-strong bg-paper p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">{r.reason}</p>
                  <p className="label text-muted">{relative(r.at)}</p>
                </div>
                <p className="mt-1 text-sm text-muted">
                  On {p ? <>“{p.caption.slice(0, 80)}” by @{p.author}</> : r.postId} · post is <strong>{p?.status ?? "unknown"}</strong>
                </p>
                <label className="label mb-1 mt-3 block" htmlFor={`rn-${r.id}`}>
                  Resolution note
                </label>
                <input id={`rn-${r.id}`} className="field" maxLength={200} value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} placeholder="e.g. Reviewed — within guidelines." />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-ink btn-sm" disabled={busy === r.id} onClick={() => run(r.id, () => runOp("reports.resolve", r.id, notes[r.id] || "Reviewed"))}>
                    <Check className="h-4 w-4" aria-hidden /> Resolve
                  </button>
                  {p && p.status === "approved" && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm text-rust"
                      disabled={busy === r.id || !(notes[r.id] ?? "").trim()}
                      title={(notes[r.id] ?? "").trim() ? undefined : "Add a note first — the member sees it"}
                      onClick={() =>
                        run(r.id, async () => {
                          if (await moderate({ postId: p.id, action: "remove", currentStatus: p.status, note: notes[r.id] })) await runOp("reports.resolve", r.id, "Post removed");
                        })
                      }
                    >
                      Remove post & resolve
                    </button>
                  )}
                  <Link href={`/lineup/post/${r.postId}`} target="_blank" className="btn btn-ghost btn-sm">
                    Open post <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {resolved.length > 0 && (
        <section className="mt-10">
          <h2 className="label-lg mb-3">Resolved</h2>
          <ul className="divide-y divide-line rounded-sm border border-line">
            {resolved.map((r) => (
              <li key={r.id} className="flex justify-between gap-3 p-3 text-sm">
                <span>
                  {r.reason} · <span className="text-muted">{r.postId}</span>
                </span>
                <span className="label text-muted">{relative(r.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// ————— Events —————
export function EventsAdmin() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [busy, run] = useBusy();
  const now = useNow();
  if (!hydrated || !now) return <Loading />;
  const upcoming = [...events].sort((a, b) => a.start.localeCompare(b.start));
  return (
    <>
      <AdminHead kicker="Show up" title="Events">
        <p className="max-w-sm text-sm text-muted">Capacity and RSVPs. Closing RSVPs stops new sign-ups and waitlist joins right away; people already going keep their spot.</p>
      </AdminHead>
      <div className="overflow-x-auto rounded-sm border border-line-strong">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-ink/5">
            <tr>
              <th className="label p-3">Event</th>
              <th className="label p-3">When</th>
              <th className="label p-3">Café</th>
              <th className="label w-48 p-3">Capacity</th>
              <th className="label p-3">RSVPs open</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {upcoming.map((e) => {
              const mine = s.registrations.filter((r) => r.eventSlug === e.slug && r.status === "registered").length;
              const going = Math.min(e.capacity, e.registered + mine);
              const pct = Math.round((going / e.capacity) * 100);
              const past = new Date(e.end).getTime() < now;
              const closed = s.ops.rsvpClosed.includes(e.slug);
              return (
                <tr key={e.slug}>
                  <td className="p-3">
                    <Link href={`/events/${e.slug}`} className="link-u font-semibold">
                      {e.title}
                    </Link>
                    <p className="text-xs text-muted">{e.kind.replaceAll("_", " ")}</p>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {fmtDate(e.start)} · {fmtTime(e.start)}
                  </td>
                  <td className="p-3">{locations.find((l) => l.slug === e.location)?.shortName}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                        <div className={`h-full ${pct >= 100 ? "bg-rust" : pct >= 85 ? "bg-sunrise" : "bg-kelp"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="numeral text-base">
                        {going}/{e.capacity}
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    {past ? (
                      <span className="label text-muted">Ended</span>
                    ) : (
                      <Switch on={!closed} label={`RSVPs open for ${e.title}`} disabled={busy === e.slug} onChange={(v) => run(e.slug, () => runOp("events.rsvp", e.slug, !v))} />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Counts are seeded demonstration numbers plus RSVPs made on this device.</p>
    </>
  );
}

// ————— Cafés —————
export function CafesAdmin() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [busy, run] = useBusy();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  if (!hydrated) return <Loading />;
  return (
    <>
      <AdminHead kicker="Operations" title="Cafés">
        <p className="max-w-sm text-sm text-muted">Pause mobile ordering when the bar is slammed or the machine is down. Notices show at the top of the order menu.</p>
      </AdminHead>
      <ul className="grid gap-4 lg:grid-cols-2">
        {locations.map((l) => {
          const st = openStatus(l);
          const paused = s.ops.orderingPaused.includes(l.slug);
          const saved = s.ops.cafeNotices[l.slug] ?? "";
          const draft = drafts[l.slug] ?? saved;
          return (
            <li key={l.slug} className="rounded-sm border border-line-strong bg-paper p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="display text-3xl leading-none">{l.name}</p>
                  <p className="text-sm text-muted">{l.address}</p>
                  <p className={`label mt-1 ${st.open ? "text-kelp" : "text-rust"}`}>{st.label}</p>
                </div>
                <div className="text-right">
                  <p className="label mb-1 text-muted">Mobile orders</p>
                  <Switch on={!paused} label={`Mobile ordering at ${l.shortName}`} disabled={busy === l.slug} onChange={(v) => run(l.slug, () => runOp("cafes.ordering", l.slug, !v))} />
                </div>
              </div>
              <label className="label mb-1 mt-4 block" htmlFor={`notice-${l.slug}`}>
                Notice on the order menu
              </label>
              <div className="flex gap-2">
                <input id={`notice-${l.slug}`} className="field" maxLength={120} value={draft} onChange={(e) => setDrafts({ ...drafts, [l.slug]: e.target.value })} placeholder="e.g. Oat milk is out until noon." />
                <button type="button" className="btn btn-ink btn-sm shrink-0" disabled={busy === `n-${l.slug}` || draft === saved} onClick={() => run(`n-${l.slug}`, () => runOp("cafes.notice", l.slug, draft))}>
                  Save
                </button>
              </div>
              <p className="mt-3 text-xs text-muted">
                Pickup ~{l.pickupMinutes} min · {l.delivery ? "Delivery on" : "No delivery"} · Hours verified {l.verifiedAt}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// ————— Rewards —————
export function RewardsAdmin() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [busy, run] = useBusy();
  if (!hydrated) return <Loading />;
  const earn: [string, string][] = [
    ["Café orders", `${clubConfig.pointsPerDollarCafe} pts per $1`],
    ["Sur Supply orders", `${clubConfig.pointsPerDollarShop} pts per $1`],
    ["Starting a subscription", `${clubConfig.subscriptionBonus} pts, once`],
    ["First visit to each café", `${clubConfig.firstVisitToCafeBonus} pts, once per café`],
    ["Approved Lineup post", `${clubConfig.approvedPostPoints} pts, max ${clubConfig.maxApprovedPostRewardsPerWeek}/week`],
    ["Event check-in", `${clubConfig.eventAttendanceDefault} pts typical, once per event`],
  ];
  return (
    <>
      <AdminHead kicker="Ritual Club" title="Rewards">
        <p className="label rounded-full bg-sunrise px-3 py-1.5 text-espresso">Status: {clubConfig.status} — not approved</p>
      </AdminHead>
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <h2 className="label-lg mb-3">Catalog</h2>
          <ul className="divide-y divide-line rounded-sm border border-line-strong bg-paper">
            {rewardsCatalog.map((r) => {
              const live = !s.ops.rewardsPaused.includes(r.id);
              return (
                <li key={r.id} className="flex items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-sm text-muted">
                      {r.cost.toLocaleString()} pts · {r.kind}
                      {r.id === "r-meetup" && " · 18+ only"}
                    </p>
                  </div>
                  <Switch on={live} label={`${r.title} available`} disabled={busy === r.id} onChange={(v) => run(r.id, () => runOp("rewards.availability", r.id, v))} />
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h2 className="label-lg mb-3">Earn rules</h2>
          <dl className="divide-y divide-line rounded-sm border border-line">
            {earn.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 p-3 text-sm">
                <dt>{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted">
            Point values live in <code className="rounded bg-ink/5 px-1">src/content/club.ts</code> (demo) and the <code className="rounded bg-ink/5 px-1">reward_rules</code> table (production). Every award is keyed, so the same order, visit, post or event can only earn once.
          </p>
        </section>
      </div>
    </>
  );
}

// ————— Campaigns —————
export function CampaignsAdmin() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [busy, run] = useBusy();
  if (!hydrated) return <Loading />;
  return (
    <>
      <AdminHead kicker="Marketing" title="Campaigns">
        <p className="max-w-sm text-sm text-muted">Home banners appear on the home page as soon as they&apos;re on. Push and email aren&apos;t connected in this demo, so they&apos;re only marked as queued.</p>
      </AdminHead>
      <ul className="grid gap-4 lg:grid-cols-3">
        {campaigns.map((c) => {
          const live = s.ops.campaignsLive.includes(c.id);
          return (
            <li key={c.id} className="flex flex-col rounded-sm border border-line-strong bg-paper p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="label rounded-full bg-ink/5 px-2 py-1">{c.channel}</p>
                <Switch on={live} label={`${c.title} live`} disabled={busy === c.id} onChange={(v) => run(c.id, () => runOp("campaigns.live", c.id, v))} />
              </div>
              <p className="display mt-4 text-3xl leading-none">{c.title}</p>
              <p className="mt-2 flex-1 text-sm text-muted">{c.body}</p>
              <p className="mt-4 text-xs">
                <strong>Audience:</strong> {c.audience}
              </p>
              <p className={`label mt-2 ${live ? "text-kelp" : "text-muted"}`}>
                {live ? (c.channel === "home banner" ? "Live on the home page" : "Queued — provider not connected") : "Draft"}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// ————— Content —————
export function ContentInventory() {
  const [tab, setTab] = useState<"films" | "stories" | "athletes">("films");
  return (
    <>
      <AdminHead kicker="Editorial" title="Content">
        <p className="max-w-sm text-sm text-muted">Everything published on Sur, with where its media came from. Editing happens in the CMS once one is connected (see docs/integrations.md); this view is the source of truth for licensing.</p>
      </AdminHead>
      <div className="mb-5 flex gap-2" role="tablist" aria-label="Content type">
        {(["films", "stories", "athletes"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className="chip" onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-sm border border-line-strong">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-ink/5">
            <tr>
              <th className="label p-3">Title</th>
              <th className="label p-3">Type</th>
              <th className="label p-3">Image licence</th>
              <th className="label p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {tab === "films" &&
              videos.map((v) => (
                <Row key={v.slug} href={`/watch/${v.slug}`} title={v.title} type={`${v.kind} · ${v.runtimeLabel}`} licence={`${photo(v.poster).license} · ${photo(v.poster).author}`} status={v.source.provider === "local" ? "Published · CC footage" : v.source.provider === "stills" ? "Published · photo sequence" : "Published"} />
              ))}
            {tab === "stories" &&
              stories.map((st) => <Row key={st.slug} href={`/journal/${st.slug}`} title={st.title} type={st.category} licence={`${photo(st.image).license} · ${photo(st.image).author}`} status="Published · demo copy" />)}
            {tab === "athletes" &&
              athletes.map((a) => <Row key={a.slug} href={`/athletes/${a.slug}`} title={a.name} type={`${a.sport} · ${a.discipline}`} licence={`${photo(a.portrait).license} · ${photo(a.portrait).author}`} status="Fictional demo athlete" />)}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Row({ href, title, type, licence, status }: { href: string; title: string; type: string; licence: string; status: string }) {
  return (
    <tr>
      <td className="p-3">
        <Link href={href} className="link-u font-semibold" target="_blank">
          {title}
          <span className="sr-only"> (opens in a new tab)</span>
        </Link>
      </td>
      <td className="p-3 text-muted">{type}</td>
      <td className="max-w-xs truncate p-3 text-muted">{licence}</td>
      <td className="p-3">{status}</td>
    </tr>
  );
}

// ————— Roles —————
const DEMO_STAFF: { handle: string; name: string; role: Role }[] = [
  { handle: "maya.ops", name: "Maya Ortiz", role: "administrator" },
  { handle: "jules.edit", name: "Jules Park", role: "editor" },
  { handle: "sam.mod", name: "Sam Reyes", role: "community_moderator" },
  { handle: "dee.sc", name: "Dee Alvarez", role: "cafe_manager" },
];
const ASSIGNABLE: Role[] = ["administrator", "editor", "community_moderator", "cafe_manager", "member"];

export function RolesAdmin() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [busy, run] = useBusy();
  const allRoles = Object.keys(rolePermissions) as Role[];
  const perms = Array.from(new Set(allRoles.flatMap((r) => rolePermissions[r])));
  if (!hydrated) return <Loading />;
  return (
    <>
      <AdminHead kicker="Access" title="Roles & permissions">
        <p className="max-w-sm text-sm text-muted">Super Admin can only be granted directly in the database, never from this screen. Demo staff below are fictional.</p>
      </AdminHead>
      <section>
        <h2 className="label-lg mb-3">Staff</h2>
        <ul className="divide-y divide-line rounded-sm border border-line-strong bg-paper">
          {DEMO_STAFF.map((p) => {
            const role = s.ops.roleGrants[p.handle] ?? p.role;
            return (
              <li key={p.handle} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-muted">@{p.handle}</p>
                </div>
                <label className="sr-only" htmlFor={`role-${p.handle}`}>
                  Role for {p.name}
                </label>
                <select id={`role-${p.handle}`} className="field w-56" value={role} disabled={busy === p.handle} onChange={(e) => run(p.handle, () => runOp("roles.assign", p.handle, e.target.value))}>
                  {ASSIGNABLE.map((r) => (
                    <option key={r} value={r}>
                      {roleLabels[r]}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="label-lg mb-3">Members</h2>
        <ul className="divide-y divide-line rounded-sm border border-line">
          {members.map((m) => {
            const suspended = s.ops.suspended.includes(m.handle);
            return (
              <li key={m.handle} className="flex items-center gap-3 p-3 text-sm">
                <span className="flex-1">
                  <strong>{m.name}</strong> <span className="text-muted">@{m.handle}</span>
                </span>
                {suspended && <span className="label text-rust">Suspended</span>}
                <button type="button" className="btn btn-ghost btn-sm" disabled={busy === m.handle} onClick={() => run(m.handle, () => runOp("accounts.suspend", m.handle, !suspended))}>
                  {suspended ? "Reinstate" : "Suspend"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="label-lg mb-3">Permission matrix</h2>
        <div className="overflow-x-auto rounded-sm border border-line-strong">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-ink/5">
              <tr>
                <th className="label p-2">Permission</th>
                {allRoles.map((r) => (
                  <th key={r} className="label p-2 text-center">
                    {roleLabels[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {perms.map((p) => (
                <tr key={p}>
                  <th scope="row" className="p-2 font-mono font-normal">
                    {p}
                  </th>
                  {allRoles.map((r) => (
                    <td key={r} className="p-2 text-center">
                      {rolePermissions[r].includes(p) ? <Check className="mx-auto h-4 w-4 text-kelp" aria-label="Yes" /> : <span className="text-muted" aria-label="No">·</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// ————— Audit —————
export function AuditLog() {
  return (
    <>
      <AdminHead kicker="Accountability" title="Audit log">
        <p className="max-w-sm text-sm text-muted">Every staff decision, who made it and why. In production this table is append-only: no role can edit or delete rows.</p>
      </AdminHead>
      <AuditList />
    </>
  );
}

function AuditList({ limit }: { limit?: number }) {
  const s = useDemo();
  const hydrated = useHydrated();
  if (!hydrated) return <Loading />;
  const rows = limit ? s.audit.slice(0, limit) : s.audit;
  if (!rows.length) return <p className="rounded-sm border border-dashed border-line-strong p-6 text-sm text-muted">No staff actions yet on this device.</p>;
  return (
    <ol className="divide-y divide-line rounded-sm border border-line-strong bg-paper">
      {rows.map((a) => (
        <li key={a.id} className="grid gap-1 p-3 text-sm sm:grid-cols-[150px_1fr_auto] sm:gap-4">
          <span className="font-mono text-xs text-muted">{a.action}</span>
          <span>
            <strong>{a.actor}</strong> <span className="text-muted">({a.role})</span> → {a.target}
            {a.note && <span className="text-muted"> · {a.note}</span>}
          </span>
          <span className="label text-muted">{relative(a.at)}</span>
        </li>
      ))}
    </ol>
  );
}

