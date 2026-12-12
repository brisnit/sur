"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ChevronDown, Plus, Volume2, VolumeX } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Photo } from "@/components/media/Photo";
import { SaveButton, ShareButton, StokedButton } from "@/components/ui/Actions";
import { athleteBySlug } from "@/content/athletes";
import { sportBySlug } from "@/content/places";
import { shorts } from "@/content/watch";
import { actions } from "@/lib/store";
import type { Video } from "@/lib/types";
import { resolveSources } from "@/lib/video";

export function ShortsFeed() {
  const params = useSearchParams();
  const router = useRouter();
  const start = Math.max(0, shorts.findIndex((v) => v.slug === params.get("v")));
  const [active, setActive] = useState(start);
  const [muted, setMuted] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current?.children[start] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root, threshold: 0.6 },
    );
    Array.from(root.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = shorts[active];
    if (v) {
      actions.recordWatch(v.slug, 1, v.source.durationSeconds);
      window.history.replaceState(null, "", `/watch/shorts?v=${v.slug}`);
    }
  }, [active]);

  return (
    <div className="fixed inset-0 z-[60] bg-[#0b0907] text-paper">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3" style={{ paddingTop: "calc(var(--safe-t) + 0.75rem)" }}>
        <button onClick={() => (window.history.length > 1 ? router.back() : router.push("/watch"))} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-black/40 backdrop-blur" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <p className="label">Sur TV · Shorts</p>
        <button onClick={() => setMuted((m) => !m)} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-black/40 backdrop-blur" aria-label={muted ? "Unmute" : "Mute"} aria-pressed={!muted}>
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>
      <div ref={scroller} className="scrollbar-none h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain" aria-label="Short clips feed">
        {shorts.map((v, i) => (
          <ShortItem key={v.slug} video={v} index={i} active={i === active} near={Math.abs(i - active) <= 1} muted={muted} total={shorts.length} />
        ))}
        <section data-index={shorts.length} className="grid h-[100dvh] snap-start place-items-center bg-espresso px-8 text-center">
          <div>
            <p className="display display-l">Your turn.</p>
            <p className="mx-auto mt-4 max-w-sm text-paper/75">The best community clips get featured right here on Sur TV.</p>
            <Link href="/lineup/drop" className="btn btn-primary mt-8">
              <Plus className="h-4 w-4" /> Drop a clip
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function ShortItem({ video, index, active, near, muted, total }: { video: Video; index: number; active: boolean; near: boolean; muted: boolean; total: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const isClip = video.source.provider === "local";
  const sources = resolveSources(video.source);
  const frames = video.source.frames ?? [];
  const [frame, setFrame] = useState(0);
  const sport = sportBySlug(video.sport);

  // One video at a time: only the active short plays.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active && !paused) v.play().catch(() => {});
    else v.pause();
  }, [active, paused]);
  useLayoutEffect(() => () => ref.current?.pause(), []);

  useEffect(() => {
    if (isClip || !active || paused) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % frames.length), 4200);
    return () => clearInterval(t);
  }, [isClip, active, paused, frames.length]);

  return (
    <section data-index={index} className="relative mx-auto h-[100dvh] snap-start overflow-hidden md:w-[min(100%,calc(100dvh*9/16))] md:rounded-none md:shadow-[0_0_120px_rgba(0,0,0,0.6)]" aria-label={`${video.title}, ${index + 1} of ${total}`}>
      <button className="absolute inset-0 z-0 block w-full" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play" : "Pause"}>
        {isClip ? (
          near ? (
            <video ref={ref} className="h-full w-full object-cover" muted={muted} loop playsInline preload={active ? "auto" : "metadata"} poster={`/media/photos/${video.poster}.jpg`}>
              {sources.map((s) => (
                <source key={s.src} src={s.src} type={s.type} />
              ))}
            </video>
          ) : (
            <Photo id={video.poster} alt="" className="absolute inset-0" sizes="(min-width:768px) 56vh, 100vw" />
          )
        ) : (
          frames.map((f, i) => (
            <motion.div key={f} className="absolute inset-0" animate={{ opacity: i === frame ? 1 : 0, scale: active && i === frame ? 1.12 : 1.02 }} transition={{ opacity: { duration: 0.9 }, scale: { duration: 5, ease: "linear" } }}>
              <Photo id={f} alt="" className="absolute inset-0" sizes="(min-width:768px) 56vh, 100vw" />
            </motion.div>
          ))
        )}
      </button>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
      {paused && <p className="label pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-2">Paused</p>}

      <div className="absolute bottom-0 left-0 right-20 z-10 p-4 pb-[calc(1.5rem+var(--safe-b))]">
        <p className="label text-paper/75">
          {sport?.name} · {video.runtimeLabel} · {isClip ? "Licensed footage" : "Photo clip"}
        </p>
        <h2 className="display display-s mt-1">{video.title}</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {video.athletes.map((a) => {
            const ath = athleteBySlug(a);
            return ath ? (
              <Link key={a} href={`/athletes/${a}`} className="label rounded-full bg-white/15 px-3 py-1.5 backdrop-blur hover:bg-white/25">
                {ath.name}
              </Link>
            ) : null;
          })}
          {video.communityPostId && (
            <Link href="/lineup" className="label rounded-full bg-sunrise px-3 py-1.5 text-espresso">
              Community film
            </Link>
          )}
        </div>
      </div>
      <div className="absolute bottom-0 right-0 z-10 flex flex-col items-center gap-2 p-3 pb-[calc(1.5rem+var(--safe-b))]">
        <StokedButton postId={`video:${video.slug}`} base={40 + index * 13} tone="light" className="!flex-col !gap-0 !rounded-2xl !px-1.5 !py-1" />
        <SaveButton itemKey={`video:${video.slug}`} label={video.title} className="bg-black/30 backdrop-blur" />
        <ShareButton title={video.title} path={`/watch/shorts?v=${video.slug}`} className="bg-black/30 backdrop-blur" />
      </div>
      {index === 0 && <ChevronDown className="absolute bottom-24 left-1/2 h-6 w-6 -translate-x-1/2 animate-bounce opacity-70 motion-reduce:animate-none" aria-hidden />}
    </section>
  );
}
