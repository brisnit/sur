"use client";

import { AnimatePresence, motion } from "motion/react";
import { Captions, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, ViewTransition } from "react";
import { Photo } from "@/components/media/Photo";
import { footage } from "@/content/watch";
import { clock } from "@/lib/format";
import { actions, getState } from "@/lib/store";
import type { Video } from "@/lib/types";
import { parseVtt, resolveSources, type Cue } from "@/lib/video";

type Props = { video: Video; autoPlay?: boolean; className?: string; onEnded?: () => void };

/**
 * Sur TV player. One API over two engines:
 *  - <video> for licensed footage (and HLS from Mux/Cloudflare when configured)
 *  - a "stills" engine that plays a timed, cinematic photo sequence
 */
export function VideoPlayer({ video, autoPlay = false, className = "", onEnded }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const isStills = video.source.provider === "stills";
  const duration = video.source.durationSeconds;
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [muted, setMuted] = useState(false);
  const [cc, setCc] = useState(true);
  const [cues, setCues] = useState<Cue[]>([]);
  const [fs, setFs] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [ended, setEnded] = useState(false);
  const lastSaved = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // captions
  useEffect(() => {
    if (!video.source.captions) return;
    fetch(video.source.captions)
      .then((r) => r.text())
      .then((txt) => setCues(parseVtt(txt)))
      .catch(() => {});
  }, [video.source.captions]);

  const save = useCallback(
    (pos: number, force = false) => {
      if (force || Math.abs(pos - lastSaved.current) >= 3) {
        lastSaved.current = pos;
        actions.recordWatch(video.slug, Math.round(pos * 10) / 10, duration);
      }
    },
    [video.slug, duration],
  );

  const play = useCallback(() => {
    if (!started) {
      // Resume from history.
      const prev = getState().watch[video.slug];
      const resumeAt = prev && !prev.completed && prev.position < duration - 2 ? prev.position : 0;
      setT(resumeAt);
      if (vid.current) vid.current.currentTime = resumeAt;
      setStarted(true);
    }
    setEnded(false);
    setPlaying(true);
    if (!isStills) vid.current?.play().catch(() => setPlaying(false));
  }, [started, video.slug, duration, isStills]);

  const pauseRef = useRef<() => void>(() => {});
  const pause = useCallback(() => {
    setPlaying(false);
    vid.current?.pause();
    save(isStills ? t : vid.current?.currentTime ?? t, true);
  }, [save, isStills, t]);

  const seek = useCallback(
    (to: number) => {
      const clamped = Math.max(0, Math.min(duration - 0.05, to));
      setT(clamped);
      if (vid.current) vid.current.currentTime = clamped;
      save(clamped, true);
    },
    [duration, save],
  );

  // stills engine clock
  useEffect(() => {
    if (!isStills || !playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => {
        const next = prev + dt;
        if (next >= duration) {
          setPlaying(false);
          setEnded(true);
          save(duration, true);
          onEnded?.();
          return duration;
        }
        save(next);
        return next;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isStills, playing, duration, save, onEnded]);

  useEffect(() => {
    // Starting playback drives the <video> element (an external system); it runs once per autoPlay change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (autoPlay) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay]);

  // Pause offscreen; pause when the page is hidden.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !document.fullscreenElement) pauseRef.current();
    }, { threshold: 0.2 });
    io.observe(el);
    const onVis = () => document.visibilityState === "hidden" && pauseRef.current();
    document.addEventListener("visibilitychange", onVis);
    const onFs = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, []);
  useLayoutEffect(() => {
    pauseRef.current = pause;
  });
  // Next.js keeps hidden routes mounted with <Activity>; stop playback when this route is hidden.
  useLayoutEffect(() => () => pauseRef.current(), []);

  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await wrap.current?.requestFullscreen();
    } catch {
      /* iOS Safari: fall back to native video fullscreen */
      (vid.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.();
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === " " || k === "k") {
      e.preventDefault();
      if (playing) pause();
      else play();
    } else if (k === "arrowright") seek(t + 5);
    else if (k === "arrowleft") seek(t - 5);
    else if (k === "m") setMuted((m) => !m);
    else if (k === "c") setCc((c) => !c);
    else if (k === "f") toggleFs();
  };

  const poke = () => {
    setControlsVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setControlsVisible(false), 2600);
  };

  const cue = cc ? cues.find((c) => t >= c.start && t <= c.end) : undefined;
  const sources = resolveSources(video.source);
  const frames = video.source.frames ?? [];
  const frameLen = duration / Math.max(1, frames.length);
  const frameIndex = Math.min(frames.length - 1, Math.floor(t / frameLen));
  const chapter = [...video.chapters].reverse().find((c) => t >= c.at);

  return (
    <div
      ref={wrap}
      className={`group/player relative isolate overflow-hidden bg-black text-paper outline-none ${fs ? "h-screen w-screen" : ""} ${className}`}
      tabIndex={0}
      role="region"
      aria-label={`Video player: ${video.title}`}
      onKeyDown={onKey}
      onMouseMove={poke}
      onTouchStart={poke}
    >
      <div className={`relative ${fs ? "h-full" : video.source.orientation === "portrait" ? "aspect-[9/16]" : "aspect-video"}`}>
        {/* engine */}
        {!isStills && sources.length > 0 && (
          <video
            ref={vid}
            className={`absolute inset-0 h-full w-full ${fs ? "object-contain" : "object-cover"} transition-opacity duration-700 ${started ? "opacity-100" : "opacity-0"}`}
            playsInline
            muted={muted}
            preload="metadata"
            onTimeUpdate={(e) => {
              const ct = e.currentTarget.currentTime;
              setT(ct);
              save(ct);
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setEnded(true);
              save(duration, true);
              onEnded?.();
            }}
          >
            {sources.map((s) => (
              <source key={s.src} src={s.src} type={s.type} />
            ))}
            {video.source.captions && <track kind="captions" src={video.source.captions} srcLang="en" label="English" />}
          </video>
        )}
        {isStills && started && (
          <div className="absolute inset-0">
            <AnimatePresence initial={false}>
              <motion.div key={frameIndex} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}>
                <motion.div className="absolute inset-0" initial={{ scale: 1.02, x: "0%" }} animate={{ scale: playing ? 1.12 : 1.06, x: frameIndex % 2 ? "-2%" : "2%" }} transition={{ duration: frameLen + 1, ease: "linear" }}>
                  <Photo id={frames[frameIndex]} alt="" className="absolute inset-0" sizes="100vw" />
                </motion.div>
              </motion.div>
            </AnimatePresence>
            <div className="grain absolute inset-0 overflow-hidden" aria-hidden />
          </div>
        )}

        {/* poster → playback */}
        <AnimatePresence>
          {!started && (
            <motion.button
              key="poster"
              onClick={play}
              className="absolute inset-0 z-10 block w-full text-left"
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              aria-label={`Play ${video.title} — ${video.runtimeLabel} · ${isStills ? "Photo film" : "Demo footage"}`}
            >
              <ViewTransition name={`film-${video.slug}`}>
                <Photo id={video.poster} alt="" className="absolute inset-0" sizes="100vw" position={video.posterPosition} preload />
              </ViewTransition>
              <div className="scrim-full absolute inset-0" />
              <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/95 text-espresso shadow-2xl transition-transform duration-500 hover:scale-110 md:h-24 md:w-24">
                <Play className="ml-1 h-8 w-8 fill-current" />
              </span>
              <span className="label absolute bottom-4 left-4 text-paper/80">
                {video.runtimeLabel} · {isStills ? "Photo film" : "Demo footage"}
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* captions */}
        {started && cue && (
          <p className="pointer-events-none absolute inset-x-0 bottom-[18%] z-10 mx-auto w-fit max-w-[86%] bg-black/70 px-3 py-1.5 text-center text-[clamp(0.95rem,1.8vw,1.35rem)] font-medium leading-snug" aria-live="off">
            {cue.text}
          </p>
        )}

        {/* end card */}
        {ended && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-black/60">
            <button onClick={() => { seek(0); play(); }} className="btn btn-light">
              <RotateCcw className="h-4 w-4" /> Watch again
            </button>
          </div>
        )}

        {/* controls */}
        {started && (
          <div className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-10 transition-opacity duration-300 md:px-5 md:pb-3 ${controlsVisible || !playing ? "opacity-100" : "opacity-0 focus-within:opacity-100"}`}>
            <Scrubber t={t} duration={duration} chapters={video.chapters} onSeek={seek} />
            <div className="mt-1 flex items-center gap-1">
              <CtlButton label={playing ? "Pause (k)" : "Play (k)"} onClick={playing ? pause : play}>
                {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
              </CtlButton>
              {!isStills && (
                <CtlButton label={muted ? "Unmute (m)" : "Mute (m)"} onClick={() => setMuted((m) => !m)} pressed={muted}>
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </CtlButton>
              )}
              <span className="label ml-2 tabular-nums text-paper/85">
                {clock(t)} / {clock(duration)}
              </span>
              {chapter && <span className="label ml-3 hidden truncate text-paper/60 sm:inline">· {chapter.title}</span>}
              <span className="ml-auto" />
              {cues.length > 0 && (
                <CtlButton label={cc ? "Hide captions (c)" : "Show captions (c)"} onClick={() => setCc((c) => !c)} pressed={cc}>
                  <Captions className={`h-5 w-5 ${cc ? "" : "opacity-50"}`} />
                </CtlButton>
              )}
              <CtlButton label={fs ? "Exit fullscreen (f)" : "Fullscreen (f)"} onClick={toggleFs}>
                {fs ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </CtlButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CtlButton({ label, onClick, children, pressed }: { label: string; onClick: () => void; children: React.ReactNode; pressed?: boolean }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} aria-pressed={pressed} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/15">
      {children}
    </button>
  );
}

function Scrubber({ t, duration, chapters, onSeek }: { t: number; duration: number; chapters: { at: number; title: string }[]; onSeek: (s: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const fromEvent = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * duration;
  };
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(t)}
      aria-valuetext={`${clock(t)} of ${clock(duration)}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.stopPropagation(); onSeek(t + 5); }
        if (e.key === "ArrowLeft") { e.stopPropagation(); onSeek(t - 5); }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onSeek(fromEvent(e.clientX));
      }}
      onPointerMove={(e) => e.buttons === 1 && onSeek(fromEvent(e.clientX))}
      className="group/scrub relative flex h-6 cursor-pointer items-center"
    >
      <div className="relative h-[3px] w-full bg-white/25 transition-[height] group-hover/scrub:h-[5px]">
        <div className="absolute inset-y-0 left-0 bg-sunrise" style={{ width: `${(t / duration) * 100}%` }} />
        {chapters.slice(1).map((c) => (
          <span key={c.at} className="absolute inset-y-0 w-[2px] bg-black/70" style={{ left: `${(c.at / duration) * 100}%` }} title={c.title} />
        ))}
      </div>
      <span className="absolute h-3 w-3 -translate-x-1/2 rounded-full bg-paper shadow" style={{ left: `${(t / duration) * 100}%` }} />
    </div>
  );
}

export const demoFootage = footage;
