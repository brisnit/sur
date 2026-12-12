"use client";

import { useSafeReducedMotion } from "@/lib/motion";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMediaQuery } from "@/lib/clock";
import { Photo } from "@/components/media/Photo";
import type { PhotoId } from "@/content/media";
import { footage } from "@/content/watch";

type Slide = { id: string; kicker: string; title: string; href: string; photo: PhotoId; video?: boolean; position?: string };

const SLIDES: Slide[] = [
  { id: "film", kicker: "Sur Original", title: "The Ritual of Adventure", href: "/watch/dawn-patrol-san-clemente", photo: "surf-water-level", video: true },
  { id: "dawn", kicker: "Dawn Patrol · Ep 1", title: "5:42 AM, San Clemente", href: "/watch/dawn-patrol-san-clemente", photo: "coast-sunrise-glass", position: "50% 60%" },
  { id: "source", kicker: "From the Source", title: "Cherries in December", href: "/watch/from-the-source-el-salvador", photo: "coffee-cherries-ripe" },
];
const SLIDE_MS = 9000;

export function Hero() {
  const reduce = useSafeReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const reduceData = useMediaQuery("(prefers-reduced-data: reduce)");
  const [userPlaying, setPlaying] = useState<boolean | null>(null);
  const playing = userPlaying ?? !reduceMotion;
  const [muted, setMuted] = useState(true);
  const [visible, setVisible] = useState(true);
  const dataSaver = useSaveData();
  const saveData = reduceData || dataSaver;
  const [tick, setTick] = useState(0);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.04, 1.16]);
  const titleY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-45%"]);
  const lineY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-80%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Pause when offscreen or when the tab is hidden (and when Activity hides this route).
  useEffect(() => {
    const el = ref.current;
    const video = videoRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      video?.pause();
    };
  }, []);

  const active = playing && visible;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active && SLIDES[index].video && !saveData) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [active, index, saveData]);

  // Slide progress
  useEffect(() => {
    if (!active) return;
    const start = performance.now() - (tick / 100) * SLIDE_MS;
    let raf = 0;
    const loop = (t: number) => {
      const p = Math.min(100, ((t - start) / SLIDE_MS) * 100);
      setTick(p);
      if (p >= 100) {
        setIndex((i) => (i + 1) % SLIDES.length);
        setTick(0);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, index]);

  const go = (i: number) => {
    setIndex(i);
    setTick(0);
  };
  const slide = SLIDES[index];

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-espresso text-paper" aria-label="Featured">
      {/* background layer */}
      <motion.div className="absolute inset-0" style={{ y: bgY, scale: bgScale }}>
        <AnimatePresence initial={false}>
          <motion.div key={slide.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}>
            <motion.div className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: active && !reduce ? 1 : 1.04 }} transition={{ duration: SLIDE_MS / 1000 + 1.5, ease: "linear" }}>
              <Photo id={slide.photo} alt="" className="absolute inset-0" position={slide.position} preload={index === 0} sizes="100vw" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        {!saveData && (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ${slide.video ? "opacity-100" : "opacity-0"}`}
            muted={muted}
            playsInline
            loop
            preload="metadata"
            poster="/media/photos/surf-water-level.jpg"
            aria-hidden
          >
            <source src={footage.bodysurf.webm} type="video/webm" />
            <source src={footage.bodysurf.mp4} type="video/mp4" />
          </video>
        )}
      </motion.div>
      <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
      <div className="scrim-full pointer-events-none absolute inset-0" aria-hidden />

      {/* letterbox — opening sequence */}
      {!reduce && (
        <>
          <motion.div className="absolute inset-x-0 top-0 z-20 h-[14vh] bg-espresso" initial={{ y: 0 }} animate={{ y: "-100%" }} transition={{ duration: 1.4, delay: 0.5, ease: [0.65, 0, 0.35, 1] }} aria-hidden />
          <motion.div className="absolute inset-x-0 bottom-0 z-20 h-[14vh] bg-espresso" initial={{ y: 0 }} animate={{ y: "100%" }} transition={{ duration: 1.4, delay: 0.5, ease: [0.65, 0, 0.35, 1] }} aria-hidden />
        </>
      )}

      {/* typography layer */}
      <motion.div className="container-x relative z-10 flex h-full flex-col justify-end pb-[calc(var(--tab-h)+7.5rem)] pt-28 md:pb-36 lg:pb-32" style={{ opacity: fade }}>
        <motion.p style={{ y: lineY }} className="label mb-5 flex items-center gap-3 text-paper/85" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }}>
          <span className="h-px w-10 bg-sunrise" aria-hidden /> Sur Coffee · Southern California
        </motion.p>
        <motion.h1 style={{ y: titleY }} className="display display-xl leading-[0.8] [text-shadow:0_2px_40px_rgba(0,0,0,.35)]">
          {["The ritual", "of adventure."].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.04em]">
              <motion.span className="block" initial={reduce ? false : { y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1.2, delay: 0.9 + i * 0.14, ease: [0.16, 1, 0.3, 1] }}>
                {i === 1 ? (
                  <>
                    of adventure<span className="text-sunrise">.</span>
                  </>
                ) : (
                  line
                )}
              </motion.span>
            </span>
          ))}
        </motion.h1>
        <motion.div className="mt-6 flex flex-col gap-6 md:mt-8 md:flex-row md:items-end md:justify-between" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
          <p className="serif max-w-md text-2xl italic leading-tight text-paper/90 md:text-[2rem]">From the first pour to the last wave.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/watch/dawn-patrol-san-clemente" className="btn btn-light">
              <Play className="h-4 w-4 fill-current" /> Watch the Film
            </Link>
            <Link href="/order" className="btn btn-ghost text-paper [--line-strong:rgb(247_242_231/.8)] hover:!bg-paper hover:!text-ink">
              Order Coffee
            </Link>
          </div>
        </motion.div>
      </motion.div>

      {/* featured story navigation + controls */}
      <div className="absolute inset-x-0 bottom-[calc(var(--tab-h)+var(--safe-b)+0.75rem)] z-10 lg:bottom-6">
        <div className="container-x flex items-end gap-4">
          <ol className="grid flex-1 grid-cols-3 gap-3 md:gap-6" aria-label="Featured stories">
            {SLIDES.map((s, i) => (
              <li key={s.id}>
                <button onClick={() => go(i)} className="group w-full text-left" aria-current={i === index ? "true" : undefined}>
                  <span className="block h-[2px] w-full overflow-hidden bg-paper/25">
                    <span className="block h-full bg-paper" style={{ width: i < index ? "100%" : i === index ? `${tick}%` : "0%", transition: i === index ? "none" : "width 300ms" }} />
                  </span>
                  <span className={`label sr-only mt-2.5 text-[10px] transition-opacity sm:not-sr-only sm:block ${i === index ? "opacity-100" : "opacity-55 group-hover:opacity-90"}`}>
                    0{i + 1} — {s.kicker}
                  </span>
                  {" "}
                  <span className={`sr-only mt-1 truncate text-sm font-medium transition-opacity md:not-sr-only md:block ${i === index ? "opacity-100" : "opacity-55"}`}>{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex shrink-0 gap-1">
            <button onClick={() => setPlaying((p) => !p)} className="grid h-11 w-11 place-items-center rounded-full bg-paper/10 backdrop-blur hover:bg-paper/20" aria-label={playing ? "Pause hero" : "Play hero"}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            {!saveData && (
              <button onClick={() => setMuted((m) => !m)} className="grid h-11 w-11 place-items-center rounded-full bg-paper/10 backdrop-blur hover:bg-paper/20" aria-label={muted ? "Unmute" : "Mute"} aria-pressed={!muted}>
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Now featuring: {slide.kicker}, {slide.title}
      </p>
    </section>
  );
}

/** Data Saver (Network Information API) — false where unsupported and on the server. */
function useSaveData() {
  return useSyncExternalStore(
    () => () => {},
    () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData),
    () => false,
  );
}
