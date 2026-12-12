"use client";

import { AlertTriangle, ArrowLeft, ArrowRight, Check, Clapperboard, Image as ImageIcon, Lock, PenLine, ShieldCheck, Upload, Users, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { PostCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { athletes } from "@/content/athletes";
import { challenges } from "@/content/community";
import { sports } from "@/content/places";
import { shorts } from "@/content/watch";
import { prepareImage, UploadError, type PreparedImage } from "@/lib/image";
import { actions, requireMember, useDemo, useHydrated } from "@/lib/store";
import type { PhotoId } from "@/content/media";
import type { CommunityPost, SportSlug, Visibility } from "@/lib/types";
import { sanitizeRegion } from "@/lib/visibility";

const SAMPLE_PHOTOS: PhotoId[] = ["surf-golden-hour", "surf-paddle-out", "coast-sunrise-bluff", "skate-plaza-palms", "mtb-alpine-meadow", "coffee-iced-terrace", "community-cleanup-duo", "travel-beach-camp"];
const SAMPLE_CLIPS = shorts.filter((v) => v.source.provider === "local").slice(0, 4);
const REGION_SUGGESTIONS = ["San Clemente", "Dana Point", "Laguna Beach", "Huntington Beach", "Ocean Beach", "North County San Diego", "Baja California", "Eastern Sierra"];
const COORD = /-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}|\d{1,3}°|https?:\/\//i;

type Draft = {
  kind: CommunityPost["kind"];
  upload?: PreparedImage;
  cover: PhotoId;
  video?: string;
  caption: string;
  story: string;
  sport: SportSlug | "";
  region: string;
  tagged: string[];
  credit: string;
  challenge: string;
  visibility: Visibility;
  rights: { own: boolean; consent: boolean; safe: boolean; guidelines: boolean };
};

const STEPS = ["Type", "Media", "Preview", "Caption", "Story", "Sport", "Region", "Tags", "Credit", "Challenge", "Audience", "Rights & safety", "Review"] as const;

export function DropWizard() {
  const s = useDemo();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [submitted, setSubmitted] = useState<CommunityPost | null>(null);
  const preChallenge = challenges.find((c) => c.slug === params.get("challenge") && c.status === "open");
  const [d, setD] = useState<Draft>(() => ({
    kind: "photo",
    cover: "surf-golden-hour",
    caption: "",
    story: "",
    sport: preChallenge?.sport ?? "",
    region: "",
    tagged: [],
    credit: "",
    challenge: preChallenge?.slug ?? "",
    visibility: "public",
    rights: { own: false, consent: false, safe: false, guidelines: false },
  }));
  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (!s.signedIn)
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <p className="label text-accent-text">Drop a session</p>
          <h1 className="display display-l mt-2">Sign in to post.</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted">Posting needs an account so we can review submissions and credit you properly.</p>
          <button type="button" className="btn btn-primary mt-8" onClick={() => requireMember("Sign in to drop a session.", () => {})}>
            Sign in
          </button>
        </div>
      </div>
    );

  if (submitted) return <Submitted post={submitted} />;

  const regionClean = sanitizeRegion(d.region);
  const regionFlag = COORD.test(d.region);
  const isMinor = s.profile.isMinor;

  const valid: Record<number, boolean> = {
    1: d.kind === "story" || Boolean(d.upload) || Boolean(d.cover) || Boolean(d.video),
    3: d.caption.trim().length >= 3,
    5: Boolean(d.sport),
    6: regionClean.length >= 2,
    11: Object.values(d.rights).every(Boolean),
  };
  const canNext = valid[i] ?? true;
  const next = () => {
    if (!canNext) return;
    setDir(1);
    setI((x) => Math.min(STEPS.length - 1, x + 1));
  };
  const back = () => {
    setDir(-1);
    setI((x) => Math.max(0, x - 1));
  };
  const submit = () => {
    if (!d.sport) return;
    const post = actions.submitPost({
      kind: d.kind,
      caption: d.caption,
      story: d.story,
      sport: d.sport,
      region: d.region,
      tagged: d.tagged,
      credit: d.credit,
      challenge: d.challenge || undefined,
      visibility: d.visibility,
      localImage: d.kind !== "video" ? d.upload?.dataUrl : undefined,
      cover: d.cover,
      video: d.kind === "video" ? d.video : undefined,
    });
    setSubmitted(post);
  };

  const preview: CommunityPost = {
    id: "preview",
    author: s.profile.handle,
    authorName: s.profile.name,
    kind: d.kind,
    media: [d.cover],
    caption: d.caption || "Your caption goes here",
    sport: (d.sport || "surf") as SportSlug,
    region: regionClean || "Your region",
    tagged: d.tagged,
    createdAt: "2026-12-11T16:00:00Z",
    status: "pending",
    visibility: d.visibility,
    stoked: 0,
    comments: [],
    localImage: d.kind !== "video" ? d.upload?.dataUrl : undefined,
    minorAccount: isMinor,
  };

  return (
    <div className="container-x pb-32 pt-6 lg:pb-16">
      <div className="flex items-center justify-between">
        <Link href="/lineup" className="label inline-flex items-center gap-1.5 text-muted hover:text-[var(--fg)]">
          <X className="h-4 w-4" /> Cancel
        </Link>
        <p className="label text-muted" aria-live="polite">
          Step {i + 1} of {STEPS.length} · {STEPS[i]}
        </p>
      </div>
      <div className="mt-3 grid gap-0.5" style={{ gridTemplateColumns: `repeat(${STEPS.length}, 1fr)` }} aria-hidden>
        {STEPS.map((st, k) => (
          <span key={st} className={`h-1 rounded-full transition-colors ${k < i ? "bg-sunrise" : k === i ? "bg-ink" : "bg-ink/10"}`} />
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
          <motion.section key={i} initial={{ opacity: 0, x: dir * 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28 }} aria-labelledby="step-h" className="min-h-[50vh]">
            {i === 0 && (
              <Step title="What are you sharing?" sub="Pick the shape of your post.">
                <div className="grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      { k: "photo", label: "Photo", sub: "A shot from the session", icon: ImageIcon },
                      { k: "video", label: "Clip", sub: "Short video, under 60s", icon: Clapperboard },
                      { k: "story", label: "Story", sub: "Words, with a cover photo", icon: PenLine },
                    ] as const
                  ).map((o) => (
                    <Choice key={o.k} on={d.kind === o.k} onClick={() => patch({ kind: o.k, video: o.k === "video" ? d.video ?? SAMPLE_CLIPS[0]?.slug : undefined })}>
                      <o.icon className="h-6 w-6" aria-hidden />
                      <span className="display mt-3 block text-3xl leading-none">{o.label}</span>
                      <span className="mt-1 block text-sm opacity-70">{o.sub}</span>
                    </Choice>
                  ))}
                </div>
              </Step>
            )}
            {i === 1 && <MediaStep d={d} patch={patch} />}
            {i === 2 && (
              <Step title="Here's how it'll look." sub="This is your card in the feed. Go back to change the media.">
                <div className="max-w-xs">
                  <PostCard post={preview} />
                </div>
              </Step>
            )}
            {i === 3 && (
              <Step title="Caption it." sub="One or two lines. What happened out there?">
                <textarea className="field min-h-32 text-lg" maxLength={300} value={d.caption} onChange={(e) => patch({ caption: e.target.value })} placeholder="Paddled out at 5:50. Worth it." aria-label="Caption" autoFocus />
                <p className="mt-1 text-right text-xs text-muted">{d.caption.length}/300</p>
              </Step>
            )}
            {i === 4 && (
              <Step title="Tell the story." sub="Optional. The longer version, for the people who want it.">
                <textarea className="field min-h-48" maxLength={2000} value={d.story} onChange={(e) => patch({ story: e.target.value })} aria-label="Story" />
                <p className="mt-1 text-right text-xs text-muted">{d.story.length}/2000</p>
              </Step>
            )}
            {i === 5 && (
              <Step title="Which sport?">
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sport">
                  {sports.map((sp) => (
                    <button key={sp.slug} type="button" role="radio" aria-checked={d.sport === sp.slug} onClick={() => patch({ sport: sp.slug })} className="chip aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper">
                      {sp.name}
                    </button>
                  ))}
                </div>
              </Step>
            )}
            {i === 6 && (
              <Step title="General region only." sub="A town or coastline, never the exact spot. Secret spots stay secret.">
                <input className="field text-lg" maxLength={80} value={d.region} onChange={(e) => patch({ region: e.target.value })} placeholder="e.g. San Clemente" aria-label="General region" aria-describedby="region-help" />
                <div className="mt-3 flex flex-wrap gap-2">
                  {REGION_SUGGESTIONS.map((r) => (
                    <button key={r} type="button" className="chip" aria-pressed={d.region === r} onClick={() => patch({ region: r })}>
                      {r}
                    </button>
                  ))}
                </div>
                <div id="region-help" className="mt-4 space-y-2 text-sm">
                  {regionFlag && (
                    <p className="flex items-start gap-2 rounded-sm bg-sunrise/20 p-3" role="alert">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> That looked like coordinates or a map link, so we stripped it. It will show as: <strong>{regionClean || "Undisclosed"}</strong>
                    </p>
                  )}
                  <p className="text-muted">Photo location data (GPS) is removed automatically when you upload.</p>
                  {isMinor && <p className="text-muted">Because you&apos;re under 18, your region won&apos;t be shown publicly at all.</p>}
                </div>
              </Step>
            )}
            {i === 7 && (
              <Step title="Who's in it?" sub="Tag Sur crew athletes. Tagging other members needs their OK, which arrives with accounts in production.">
                <div className="grid gap-2 sm:grid-cols-2">
                  {athletes.map((a) => {
                    const on = d.tagged.includes(a.slug);
                    return (
                      <button key={a.slug} type="button" aria-pressed={on} onClick={() => setD((x) => ({ ...x, tagged: x.tagged.includes(a.slug) ? x.tagged.filter((t) => t !== a.slug) : [...x.tagged, a.slug].slice(0, 5) }))} className={`flex items-center gap-3 rounded-sm border p-2 text-left ${on ? "border-ink bg-ink text-paper" : "border-line-strong"}`}>
                        <Photo id={a.portrait} alt="" className="h-10 w-10 shrink-0 rounded-full" sizes="40px" position={a.portraitPosition} />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold">{a.name}</span>
                          <span className="label text-[10px] opacity-70">{a.discipline}</span>
                        </span>
                        {on && <Check className="h-4 w-4" aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </Step>
            )}
            {i === 8 && (
              <Step title="Who shot it?" sub="Credit the photographer or filmer. Leave blank if it was you.">
                <input className="field text-lg" maxLength={60} value={d.credit} onChange={(e) => patch({ credit: e.target.value })} placeholder="@handle or name" aria-label="Credit" />
              </Step>
            )}
            {i === 9 && (
              <Step title="Enter a challenge?" sub="Optional. Points are awarded once your post is approved.">
                <div className="grid gap-2">
                  <Choice on={!d.challenge} onClick={() => patch({ challenge: "" })}>
                    <span className="font-semibold">No challenge</span>
                  </Choice>
                  {challenges
                    .filter((c) => c.status === "open")
                    .map((c) => (
                      <Choice key={c.slug} on={d.challenge === c.slug} onClick={() => patch({ challenge: c.slug })}>
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold">{c.title}</span>
                          <span className="label text-[10px] opacity-70">+{c.rewardPoints} pts · proposed</span>
                        </span>
                        <span className="block text-sm opacity-70">{c.tagline}</span>
                      </Choice>
                    ))}
                </div>
              </Step>
            )}
            {i === 10 && (
              <Step title="Who can see it?" sub="Every post is reviewed first, whatever you pick.">
                <div className="grid gap-2">
                  {(
                    [
                      { v: "public", label: "Everyone", sub: "Can appear in feeds, challenges and on Sur TV if featured", icon: Users },
                      { v: "followers", label: "Followers", sub: "Only people who follow you", icon: ShieldCheck },
                      { v: "private", label: "Only me", sub: "A private log of your sessions", icon: Lock },
                    ] as const
                  ).map((o) => (
                    <Choice key={o.v} on={d.visibility === o.v} onClick={() => patch({ visibility: o.v })}>
                      <span className="flex items-center gap-3">
                        <o.icon className="h-5 w-5 shrink-0" aria-hidden />
                        <span>
                          <span className="block font-semibold">{o.label}</span>
                          <span className="block text-sm opacity-70">{o.sub}</span>
                        </span>
                      </span>
                    </Choice>
                  ))}
                </div>
              </Step>
            )}
            {i === 11 && (
              <Step title="Quick check." sub="All four are required. They protect you and everyone in the shot.">
                <div className="grid gap-2">
                  {(
                    [
                      ["own", "I took this, or I have permission to share it."],
                      ["consent", "Anyone clearly identifiable in it is OK with it being posted."],
                      ["safe", "It doesn't show or encourage reckless behavior, trespassing or ignoring local rules."],
                      ["guidelines", "It follows the community guidelines."],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k} className={`flex cursor-pointer items-start gap-3 rounded-sm border p-4 ${d.rights[k] ? "border-ink" : "border-line-strong"}`}>
                      <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--color-sunrise)]" checked={d.rights[k]} onChange={(e) => {
                          const on = e.target.checked;
                          setD((x) => ({ ...x, rights: { ...x.rights, [k]: on } }));
                        }} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">
                  Read the <Link href="/guidelines" className="underline">community guidelines</Link>. Challenge points are never awarded for risk — bigger isn&apos;t better here.
                </p>
              </Step>
            )}
            {i === 12 && (
              <Step title="Ready to drop?" sub="Your post goes to a moderator first. You'll get a notification when it's reviewed.">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <Sum k="Type" v={{ photo: "Photo", video: "Clip", story: "Story", collection: "Collection" }[d.kind]} />
                  <Sum k="Sport" v={sports.find((x) => x.slug === d.sport)?.name ?? "—"} />
                  <Sum k="Region" v={isMinor ? "Hidden (under 18)" : regionClean || "Undisclosed"} />
                  <Sum k="Audience" v={{ public: "Everyone", followers: "Followers", private: "Only me" }[d.visibility]} />
                  <Sum k="Tagged" v={d.tagged.length ? d.tagged.map((t) => athletes.find((a) => a.slug === t)?.name).join(", ") : "Nobody"} />
                  <Sum k="Challenge" v={challenges.find((c) => c.slug === d.challenge)?.title ?? "None"} />
                  <Sum k="Credit" v={d.credit || "You"} />
                  <Sum k="Media" v={d.upload ? `Your photo · ${Math.round(d.upload.bytes / 1024)} KB · location data removed` : d.kind === "video" ? "Sample clip (demo)" : "Sample photo (demo)"} />
                </dl>
                <p className="serif mt-6 text-2xl">“{d.caption}”</p>
              </Step>
            )}
          </motion.section>

        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--nav-h)+1.5rem)]">
            <p className="label mb-3 text-muted">Preview</p>
            <PostCard post={preview} />
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(var(--tab-h)+var(--safe-b))] z-30 border-t rule bg-[var(--bg)]/95 backdrop-blur lg:static lg:mt-10 lg:border-0 lg:bg-transparent">
        <div className="container-x flex items-center justify-between gap-3 py-3 lg:px-0">
          <button type="button" className="btn btn-ghost" onClick={back} disabled={i === 0}>
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {i < STEPS.length - 1 ? (
            <button type="button" className="btn btn-ink" onClick={next} disabled={!canNext}>
              {[4, 7, 8, 9].includes(i) && !(i === 4 ? d.story : i === 7 ? d.tagged.length : i === 8 ? d.credit : d.challenge) ? "Skip" : "Next"} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={submit}>
              <Upload className="h-4 w-4" /> Submit for review
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Step({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 id="step-h" className="display display-l leading-[0.88]">
        {title}
      </h1>
      {sub && <p className="mt-2 max-w-xl text-muted">{sub}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick} className={`block w-full rounded-sm border p-4 text-left transition-colors ${on ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper hover:border-ink"}`}>
      {children}
    </button>
  );
}

function Sum({ k, v }: { k: string; v: string }) {
  return (
    <div className="border-b rule pb-2">
      <dt className="label text-muted">{k}</dt>
      <dd className="mt-0.5">{v}</dd>
    </div>
  );
}

function MediaStep({ d, patch }: { d: Draft; patch: (p: Partial<Draft>) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const clips = useMemo(() => SAMPLE_CLIPS, []);

  const onFile = async (f?: File) => {
    if (!f) return;
    setErr(null);
    setBusy(true);
    try {
      patch({ upload: await prepareImage(f) });
    } catch (e) {
      setErr(e instanceof UploadError ? e.message : "Something went wrong reading that image.");
    } finally {
      setBusy(false);
    }
  };

  if (d.kind === "video")
    return (
      <Step title="Pick a clip." sub="Video uploads go straight to Mux in production. In this demo, choose a licensed sample clip.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Sample clip">
          {clips.map((v) => (
            <button key={v.slug} type="button" role="radio" aria-checked={d.video === v.slug} onClick={() => patch({ video: v.slug, cover: v.poster })} className={`relative aspect-[9/16] overflow-hidden rounded-sm ${d.video === v.slug ? "ring-4 ring-sunrise" : ""}`}>
              <Photo id={v.poster} alt="" className="absolute inset-0" sizes="200px" />
              <span className="label absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-2 text-left text-paper">{v.title}</span>
            </button>
          ))}
        </div>
      </Step>
    );

  return (
    <Step title={d.kind === "story" ? "Add a cover photo." : "Add your photo."} sub="JPG, PNG or WebP up to 15 MB. We strip location and camera data before anything is saved.">
      <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <div>
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFile(e.dataTransfer.files?.[0]);
            }}
            className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed border-line-strong bg-paper text-center hover:border-ink" aria-describedby="upload-status">
            {d.upload ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.upload.dataUrl} alt="Your upload" className="h-full w-full object-cover" />
            ) : (
              <>
                <Upload className="h-7 w-7" aria-hidden />
                <span className="font-semibold">{busy ? "Processing…" : "Choose a photo"}</span>
                <span className="text-sm text-muted">or drop it here</span>
              </>
            )}
          </button>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
            aria-label="Upload a photo"
          />
          <div id="upload-status" className="mt-2 text-sm" role="status">
            {err && <p className="text-rust">{err}</p>}
            {d.upload && (
              <p className="flex flex-wrap items-center gap-2 text-kelp">
                <ShieldCheck className="h-4 w-4" aria-hidden />
                {d.upload.hadMetadata ? "Location & camera data removed." : "No location data found. Re-encoded to be safe."} {d.upload.width}×{d.upload.height}
                <button type="button" className="label link-u text-[var(--fg)]" onClick={() => patch({ upload: undefined })}>
                  Remove
                </button>
              </p>
            )}
          </div>
        </div>
        <div>
          <p className="label mb-2 text-muted">Or use a sample photo (demo)</p>
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Sample photo">
            {SAMPLE_PHOTOS.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={!d.upload && d.cover === p} onClick={() => patch({ cover: p, upload: undefined })} className={`relative aspect-square overflow-hidden rounded-sm ${!d.upload && d.cover === p ? "ring-4 ring-sunrise" : ""}`}>
                <Photo id={p} alt="" className="absolute inset-0" sizes="100px" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Step>
  );
}

function Submitted({ post }: { post: CommunityPost }) {
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-16 text-center">
      <div>
        <motion.div initial={{ scale: 0.5, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sunrise text-espresso">
          <Check className="h-10 w-10" aria-hidden />
        </motion.div>
        <h1 className="display display-xl mt-6 leading-[0.82]">Dropped.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg">Your post is in review. Only you can see it until a moderator approves it, usually within a day.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/lineup/post/${post.id}`} className="btn btn-ink">
            View your post
          </Link>
          <Link href="/lineup" className="btn btn-ghost">
            Back to The Lineup
          </Link>
        </div>
        <p className="mt-8 text-xs text-muted">Demo tip: open Admin → Moderation (passcode on the admin login page) to approve it yourself.</p>
      </div>
    </div>
  );
}
