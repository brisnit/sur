"use client";

import { AlertTriangle, ArrowLeft, Ban, Clock, Flag, MapPin, MoreHorizontal, ShieldCheck, Trash2, Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AthleteChip, PostCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { SaveButton, ShareButton, StokedButton } from "@/components/ui/Actions";
import { Sheet } from "@/components/ui/Sheet";
import { athleteBySlug, memberByHandle } from "@/content/athletes";
import { challengeBySlug, communityPosts } from "@/content/community";
import { sportBySlug } from "@/content/places";
import { videoBySlug } from "@/content/watch";
import { fmtDate } from "@/lib/format";
import { allPosts, actions, useDemo, useHydrated } from "@/lib/store";
import { posterFor, resolveSources } from "@/lib/video";
import { canViewPost, isPubliclyListed } from "@/lib/visibility";
import { Comments } from "./Comments";

const REPORT_REASONS = ["Unsafe or reckless behavior", "Reveals a private location or secret spot", "Harassment or hate", "Spam or scam", "Not their content / copyright", "Involves a minor inappropriately", "Something else"];

export function PostDetail({ id }: { id: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const router = useRouter();
  const [reportOpen, setReportOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  const post = allPosts(s).find((p) => p.id === id);
  const viewer = { handle: s.signedIn ? s.profile.handle : undefined, role: s.signedIn ? ("member" as const) : ("guest" as const), following: s.follows.filter((f) => f.startsWith("member:")).map((f) => f.slice(7)) };

  // Same response whether the post doesn't exist or the viewer can't see it — no information leak.
  if (!post || !canViewPost(post, viewer) || (s.blocked.includes(post.author) && post.author !== viewer.handle))
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <h1 className="display display-l">This post isn&apos;t available.</h1>
          <p className="mt-3 text-muted">It may still be in review, private, or removed.</p>
          <Link href="/lineup" className="btn btn-primary mt-8">
            Back to The Lineup
          </Link>
        </div>
      </div>
    );

  const mine = post.author === viewer.handle;
  const member = memberByHandle(post.author);
  const ch = post.challenge ? challengeBySlug(post.challenge) : undefined;
  const sport = sportBySlug(post.sport);
  const clip = post.video ? videoBySlug(post.video) : undefined;
  const mod = s.moderation[post.id];
  const more = (hydrated ? allPosts(s) : communityPosts).filter((p) => p.id !== post.id && isPubliclyListed(p) && (p.author === post.author || p.sport === post.sport) && !s.blocked.includes(p.author)).slice(0, 4);
  const commentsLimited = post.minorAccount;

  return (
    <article className="pb-16">
      <div className="container-x flex items-center justify-between pt-6">
        <button type="button" onClick={() => (history.length > 1 ? router.back() : router.push("/lineup"))} className="label inline-flex items-center gap-1.5 text-muted hover:text-[var(--fg)]">
          <ArrowLeft className="h-4 w-4" /> The Lineup
        </button>
        {!mine && (
          <button type="button" onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" aria-label="More options">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        )}
      </div>

      {mine && post.status !== "approved" && <StatusBanner status={post.status} note={mod?.note} onEdit={() => setEditing(true)} />}

      <div className="container-x mt-6 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div className="relative">
          <div className={`relative overflow-hidden rounded-sm bg-espresso ${clip?.source.orientation === "portrait" ? "mx-auto aspect-[9/16] max-h-[80vh]" : "aspect-[4/5] md:aspect-[4/3]"}`}>
            {clip && clip.source.provider === "local" ? (
              <video className="absolute inset-0 h-full w-full object-cover" controls playsInline loop muted poster={posterFor(clip.source, `/media/photos/${clip.poster}.jpg`)} aria-label={post.caption}>
                {resolveSources(clip.source).map((src) => (
                  <source key={src.src} src={src.src} type={src.type} />
                ))}
              </video>
            ) : post.localImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.localImage} alt={post.caption} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <Photo id={post.media[0]} alt={post.caption} className="absolute inset-0" sizes="(min-width:1024px) 60vw, 100vw" preload />
            )}
            {post.recognition && <span className="label absolute left-4 top-4 bg-sunrise px-2.5 py-1.5 text-espresso">{post.recognition}</span>}
          </div>
          {!post.localImage && <p className="label mt-2 text-[10px] text-muted">Demo post using licensed photography · see credits</p>}
        </div>

        <div>
          <div className="flex items-center gap-3">
            {member && <Photo id={member.avatar} alt="" className="h-12 w-12 shrink-0 rounded-full" sizes="48px" />}
            <div>
              <p className="font-semibold">{post.authorName}</p>
              <p className="label text-muted">
                @{post.author}
                {member && !post.minorAccount && ` · ${member.hometown}`}
              </p>
            </div>
          </div>
          <p className="serif mt-6 text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">{post.caption}</p>
          {post.story && <p className="mt-4 whitespace-pre-line leading-relaxed">{post.story}</p>}

          <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {sport && (
              <div>
                <dt className="sr-only">Sport</dt>
                <dd>
                  <Link href={`/sports/${sport.slug}`} className="label link-u">
                    {sport.name}
                  </Link>
                </dd>
              </div>
            )}
            {!post.minorAccount && (
              <div className="flex items-center gap-1 text-muted">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                <dt className="sr-only">Region</dt>
                <dd>{post.region} (general region)</dd>
              </div>
            )}
            <div className="flex items-center gap-1 text-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              <dt className="sr-only">Posted</dt>
              <dd>{fmtDate(post.createdAt, { month: "short", day: "numeric", year: "numeric" })}</dd>
            </div>
            {post.credit && (
              <div className="text-muted">
                <dt className="inline">Shot by </dt>
                <dd className="inline">{post.credit}</dd>
              </div>
            )}
          </dl>

          {post.status === "approved" && (
            <div className="mt-6 flex items-center gap-1">
              <StokedButton postId={post.id} base={post.stoked} />
              <SaveButton itemKey={`post:${post.id}`} label={post.caption} />
              {post.visibility === "public" && <ShareButton title={`@${post.author} on The Lineup`} path={`/lineup/post/${post.id}`} />}
            </div>
          )}

          {ch && (
            <Link href={`/lineup/challenges/${ch.slug}`} className="mt-6 flex items-center gap-3 rounded-sm border border-line-strong p-4 hover:border-ink">
              <Trophy className="h-5 w-5 text-accent-text" aria-hidden />
              <span>
                <span className="label block text-muted">Challenge entry</span>
                <span className="font-semibold">{ch.title}</span>
              </span>
            </Link>
          )}
          {post.tagged.filter((t) => athleteBySlug(t)).length > 0 && (
            <div className="mt-6">
              <p className="label mb-3 text-muted">Tagged</p>
              <div className="flex flex-wrap gap-4">
                {post.tagged.filter((t) => athleteBySlug(t)).map((t) => (
                  <AthleteChip key={t} slug={t} />
                ))}
              </div>
            </div>
          )}

          {mine && (
            <div className="mt-8 flex flex-wrap gap-2 border-t rule pt-5">
              <span className="label mr-auto flex items-center gap-1.5 text-muted">
                <ShieldCheck className="h-4 w-4" aria-hidden /> Visible to: {post.visibility === "public" ? "Everyone" : post.visibility === "followers" ? "Followers" : "Only you"}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  actions.deleteMyPost(post.id);
                  router.push("/profile?tab=posts");
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          )}

          <div className="mt-10">
            {post.status !== "approved" ? null : commentsLimited ? (
              <p className="flex items-start gap-2 rounded-sm bg-paper p-4 text-sm text-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> Comments are turned off on posts from members under 18. Show some love with a Stoked instead.
              </p>
            ) : (
              <Comments threadKey={post.id} seed={post.comments} />
            )}
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="container-x mt-16 border-t border-line-strong pt-8">
          <h2 className="label-lg mb-6">More sessions</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {more.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      <Sheet open={menu} onClose={() => setMenu(false)} title="Post options">
        <div className="grid gap-2">
          <button
            type="button"
            className="flex items-center gap-3 rounded-sm border border-line-strong p-4 text-left hover:border-ink"
            onClick={() => {
              setMenu(false);
              setReportOpen(true);
            }}
          >
            <Flag className="h-5 w-5" aria-hidden /> Report this post
          </button>
          <button
            type="button"
            className="flex items-center gap-3 rounded-sm border border-line-strong p-4 text-left hover:border-ink"
            onClick={() => {
              actions.block(post.author);
              setMenu(false);
              router.push("/lineup");
            }}
          >
            <Ban className="h-5 w-5" aria-hidden /> Block @{post.author}
          </button>
        </div>
      </Sheet>
      <Sheet open={reportOpen} onClose={() => setReportOpen(false)} title="Why are you reporting this?">
        <ul className="grid gap-2">
          {REPORT_REASONS.map((r) => (
            <li key={r}>
              <button
                type="button"
                className="w-full rounded-sm border border-line-strong p-4 text-left hover:border-ink"
                onClick={() => {
                  actions.report(post.id, r);
                  setReportOpen(false);
                }}
              >
                {r}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">Reports are confidential. If someone is in danger, contact local emergency services.</p>
      </Sheet>
      {mine && <EditSheet open={editing} onClose={() => setEditing(false)} id={post.id} caption={post.caption} region={post.region} story={post.story} />}
    </article>
  );
}

function StatusBanner({ status, note, onEdit }: { status: string; note?: string; onEdit: () => void }) {
  const cfg =
    status === "pending"
      ? { tone: "bg-lowers/30", title: "In review", body: "Only you can see this. Most posts are reviewed within a day." }
      : status === "changes_requested"
        ? { tone: "bg-sunrise/25", title: "Changes requested", body: note ?? "A moderator asked for a small change before this can go live." }
        : status === "rejected"
          ? { tone: "bg-rust/15", title: "Not approved", body: note ?? "This post didn't meet the community guidelines." }
          : { tone: "bg-ink/10", title: "Removed", body: note ?? "This post was removed." };
  return (
    <div className={`${cfg.tone} mt-4`} role="status">
      <div className="container-x flex flex-wrap items-center gap-3 py-4">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
        <p className="flex-1">
          <strong>{cfg.title}.</strong> {cfg.body}
        </p>
        {status === "changes_requested" && (
          <button type="button" className="btn btn-ink btn-sm" onClick={onEdit}>
            Edit & resubmit
          </button>
        )}
        <Link href="/guidelines" className="label link-u">
          Guidelines
        </Link>
      </div>
    </div>
  );
}

function EditSheet({ open, onClose, id, caption, region, story }: { open: boolean; onClose: () => void; id: string; caption: string; region: string; story?: string }) {
  const [c, setC] = useState(caption);
  const [r, setR] = useState(region);
  const [st, setSt] = useState(story ?? "");
  return (
    <Sheet open={open} onClose={onClose} title="Edit & resubmit">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          actions.resubmitPost(id, { caption: c, region: r, story: st });
          onClose();
        }}
        className="grid gap-4"
      >
        <label>
          <span className="label mb-1.5 block">Caption</span>
          <textarea className="field min-h-24" maxLength={300} value={c} onChange={(e) => setC(e.target.value)} required />
        </label>
        <label>
          <span className="label mb-1.5 block">General region</span>
          <input className="field" maxLength={48} value={r} onChange={(e) => setR(e.target.value)} />
        </label>
        <label>
          <span className="label mb-1.5 block">Story</span>
          <textarea className="field min-h-32" maxLength={2000} value={st} onChange={(e) => setSt(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary">
          Resubmit for review
        </button>
      </form>
    </Sheet>
  );
}
