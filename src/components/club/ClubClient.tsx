"use client";

import { Logo } from "@/components/brand/Logo";
import { Gift, Info, Lock, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { clubConfig, rewardsCatalog, stamps } from "@/content/club";
import { fmtDate } from "@/lib/format";
import { balanceOf, lifetimeOf, tierFor } from "@/lib/rewards";
import { actions, ADULT_ONLY_REWARDS, requireMember, useDemo, useHydrated } from "@/lib/store";
import { Stamp } from "./Stamp";

export function ClubClient() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [qr, setQr] = useState<string | null>(null);
  const memberId = `SUR-DEMO-${s.profile.handle.toUpperCase().replace(/[^A-Z0-9]/g, "")}-${(s.profile.handle.length * 7919).toString(36).toUpperCase()}`;

  useEffect(() => {
    if (!hydrated || !s.signedIn) return;
    QRCode.toDataURL(`sur-club:${memberId}`, { margin: 1, width: 320, color: { dark: "#15110d", light: "#f7f2e7" }, errorCorrectionLevel: "M" }).then(setQr);
  }, [hydrated, s.signedIn, memberId]);

  const balance = hydrated ? balanceOf(s.ledger) : 0;
  const life = hydrated ? lifetimeOf(s.ledger) : 0;
  const { current, next, progress } = tierFor(life);
  const collected = new Map((hydrated ? s.stamps : []).map((x) => [x.id, x.at]));

  return (
    <>
      <section className="theme-ink relative overflow-hidden">
        <div className="container-x grid gap-10 pb-14 pt-10 md:grid-cols-[1fr_auto] md:items-center md:pt-16">
          <div>
            <p className="label text-sunrise">The Ritual Club · Proposed program</p>
            <h1 className="display display-xl mt-2 leading-[0.8]">
              Show up.
              <br />
              Get stamped.
            </h1>
            <p className="lede mt-4 max-w-lg text-paper/80">Points for coffee, stamps for showing up, and rewards that get you closer to the people and places behind the cup.</p>
            {!hydrated ? null : !s.signedIn ? (
              <button type="button" className="btn btn-primary mt-8" onClick={() => requireMember("Join the Ritual Club to collect points and stamps.", () => {})}>
                Join free
              </button>
            ) : (
              <div className="mt-8 max-w-md">
                <div className="flex items-baseline justify-between">
                  <p className="label text-paper/70">{current.name}</p>
                  {next && <p className="label text-paper/70">{next.name}</p>}
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper/15" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={next ? `Progress to ${next.name}` : "Top tier reached"}>
                  <motion.div className="h-full rounded-full bg-sunrise" initial={{ width: 0 }} animate={{ width: `${progress * 100}%` }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
                </div>
                <p className="mt-2 text-sm text-paper/70">{next ? `${(next.min - life).toLocaleString()} lifetime points to ${next.name}.` : "Top tier. Legend."}</p>
              </div>
            )}
          </div>
          {hydrated && s.signedIn && (
            <motion.div initial={{ rotate: -6, y: 30, opacity: 0 }} animate={{ rotate: -3, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 16 }} className="mx-auto w-[300px] rounded-[18px] bg-paper p-5 text-ink [--muted:#65584a] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
              <div className="flex items-start justify-between">
                <div>
                  <Logo className="h-7" />
                  <p className="label mt-1 text-[9px] text-muted">Ritual Club</p>
                </div>
                <span className="label rounded-full bg-sunrise px-2 py-0.5 text-[10px] text-espresso">{current.name}</span>
              </div>
              <div className="mx-auto mt-4 aspect-square w-full overflow-hidden rounded-md bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {qr ? <img src={qr} alt={`Member QR code for ${s.profile.name}`} className="h-full w-full" /> : <div className="skeleton h-full w-full" />}
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="font-semibold">{s.profile.name}</p>
                  <p className="label text-[9px] text-muted">{memberId}</p>
                </div>
                <div className="text-right">
                  <p className="numeral text-3xl leading-none">{balance.toLocaleString()}</p>
                  <p className="label text-[9px] text-muted">points</p>
                </div>
              </div>
              <p className="mt-3 text-center text-[10px] text-muted">Demo card · scan at the register in production</p>
            </motion.div>
          )}
        </div>
      </section>

      <section id="passport" className="container-x scroll-mt-24 py-14" aria-labelledby="passport-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-accent-text">Passport</p>
            <h2 id="passport-h" className="display display-l mt-1">
              {collected.size} of {stamps.length} stamps
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted">Visit every café, show up to events and finish challenges. Each stamp can only be collected once.</p>
        </div>
        <div className="paper-grain relative mt-8 rounded-sm border border-line-strong bg-paper p-6 md:p-10">
          <ul className="grid grid-cols-3 gap-6 sm:grid-cols-4 lg:grid-cols-8">
            {stamps.map((st, i) => {
              const at = collected.get(st.id);
              return (
                <li key={st.id} className="flex flex-col items-center text-center">
                  <motion.div
                    initial={at ? { scale: 1.6, opacity: 0, rotate: -18 } : { opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={at ? { type: "spring", stiffness: 380, damping: 16, delay: (i % 8) * 0.06 } : { duration: 0.4 }}
                  >
                    <Stamp def={st} collected={Boolean(at)} size={96} rotate={at ? ((i * 37) % 15) - 7 : 0} />
                  </motion.div>
                  <p className="label mt-2 text-[10px]">{st.kind}</p>
                  <p className="text-[11px] text-muted">{at ? fmtDate(at, { month: "short", day: "numeric" }) : "Not yet"}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="theme-sand py-14" aria-labelledby="rewards-h">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="rewards-h" className="display display-l">
              Rewards
            </h2>
            {hydrated && s.signedIn && <p className="numeral text-3xl">{balance.toLocaleString()} pts</p>}
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rewardsCatalog.map((r) => {
              const minorBlocked = s.profile.isMinor && ADULT_ONLY_REWARDS.includes(r.id);
              const short = balance < r.cost;
              const redemption = hydrated ? s.redemptions.find((x) => x.rewardId === r.id) : undefined;
              return (
                <li key={r.id} className="flex flex-col rounded-sm border border-line-strong bg-paper p-5">
                  <div className="flex items-start justify-between gap-3">
                    <Gift className="h-6 w-6 text-accent-text" aria-hidden />
                    <span className="numeral text-2xl">{r.cost.toLocaleString()}</span>
                  </div>
                  <p className="display mt-3 text-3xl leading-none">{r.title}</p>
                  <p className="mt-1 flex-1 text-sm text-muted">{r.note}</p>
                  {redemption && (
                    <p className="mt-3 rounded-sm bg-kelp/10 p-2 text-sm text-kelp">
                      Last code: <strong>{redemption.code}</strong>
                    </p>
                  )}
                  {hydrated && s.ops.rewardsPaused.includes(r.id) ? (
                    <p className="mt-4 text-sm text-muted">Paused for now. Check back soon.</p>
                  ) : minorBlocked ? (
                    <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                      <Lock className="h-4 w-4" aria-hidden /> 18+ only
                    </p>
                  ) : (
                    <button
                      type="button"
                      className={`btn mt-4 ${short ? "btn-ghost" : "btn-ink"}`}
                      disabled={!hydrated || (s.signedIn && short)}
                      onClick={() => (s.signedIn ? actions.redeemReward(r.id) : requireMember("Join to redeem rewards.", () => {}))}
                    >
                      {!s.signedIn ? "Join to redeem" : short ? `${(r.cost - balance).toLocaleString()} more to go` : "Redeem"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="container-x grid gap-10 py-14 lg:grid-cols-2" aria-label="How it works">
        <div>
          <h2 className="display display-m">How you earn</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {[
              ["Café orders", `${clubConfig.pointsPerDollarCafe} pts per $1`],
              ["Sur Supply orders", `${clubConfig.pointsPerDollarShop} pts per $1`],
              ["First visit to each café", `+${clubConfig.firstVisitToCafeBonus}`],
              ["Starting a subscription", `+${clubConfig.subscriptionBonus}`],
              ["Approved Lineup post", `+${clubConfig.approvedPostPoints} (max ${clubConfig.maxApprovedPostRewardsPerWeek}/week)`],
              ["Checking in at an event", `+${clubConfig.eventAttendanceDefault} typical`],
              ["Finishing a challenge", "Varies, once per challenge"],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between gap-4 py-3">
                <span>{k}</span>
                <span className="numeral text-lg">{v}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {clubConfig.tiers.map((t) => (
              <div key={t.name} className={`rounded-sm border p-4 ${t.name === current.name ? "border-ink bg-paper" : "border-line"}`}>
                <p className="display text-2xl leading-none">{t.name}</p>
                <p className="label mt-1 text-[10px] text-muted">{t.min.toLocaleString()}+ lifetime</p>
                <ul className="mt-2 space-y-1 text-xs">
                  {t.perks.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 rounded-sm bg-lowers/25 p-4 text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            Every value on this page is a proposal for discussion (status: {clubConfig.status}). Nothing here is an offer until Sur approves the program.
          </p>
          <p className="mt-3 flex items-start gap-2 text-sm text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            Fair play: each order, post, event and challenge can only earn once; post rewards are capped weekly; nothing rewards risk-taking. See the <Link href="/guidelines" className="underline">guidelines</Link>.
          </p>
        </div>
        {hydrated && s.signedIn && (
          <div>
            <h2 className="display display-m">History</h2>
            <ul className="mt-6 max-h-[560px] divide-y divide-line overflow-y-auto border-y border-line">
              {[...s.ledger]
                .sort((a, b) => b.at.localeCompare(a.at))
                .map((e) => (
                  <li key={e.id} className="flex justify-between gap-4 py-3">
                    <span>
                      <span className="block">{e.reason}</span>
                      <span className="text-xs text-muted">{fmtDate(e.at, { month: "short", day: "numeric", year: "numeric" })}</span>
                    </span>
                    <span className={`numeral text-xl ${e.points < 0 ? "text-rust" : "text-kelp"}`}>
                      {e.points > 0 ? "+" : ""}
                      {e.points}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
