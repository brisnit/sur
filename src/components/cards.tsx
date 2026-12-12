"use client";

import Link from "next/link";
import { ArrowUpRight, Play, Images, Film, FileText } from "lucide-react";
import { useRef, useState, ViewTransition } from "react";
import { Photo } from "@/components/media/Photo";
import { ProductArt } from "@/components/product/ProductArt";
import { SaveButton, StokedButton } from "@/components/ui/Actions";
import { athleteBySlug } from "@/content/athletes";
import { locationBySlug, sportBySlug } from "@/content/places";
import { seriesBySlug } from "@/content/watch";
import { dayNum, fmtDay, fmtTime, monthShort, relative } from "@/lib/format";
import { useDemo, useHydrated } from "@/lib/store";
import type { Athlete, CommunityPost, Product, Story, SurEvent, Video } from "@/lib/types";

export function FilmCard({ video, size = "m", priority, shared = false }: { video: Video; size?: "xl" | "l" | "m" | "s"; priority?: boolean; shared?: boolean }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const progress = hydrated ? s.watch[video.slug] : undefined;
  const series = video.series ? seriesBySlug(video.series) : undefined;
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const canPreview = video.source.provider === "local" && size !== "s";
  const aspect = size === "xl" ? "aspect-[4/5] md:aspect-[16/9]" : size === "l" ? "aspect-[4/5] md:aspect-[3/2]" : size === "s" ? "aspect-[16/10]" : "aspect-[4/3]";

  return (
    <Link
      href={`/watch/${video.slug}`}
      className="group relative block overflow-hidden bg-espresso text-paper"
      onMouseEnter={() => {
        setHover(true);
        ref.current?.play().catch(() => {});
      }}
      onMouseLeave={() => {
        setHover(false);
        ref.current?.pause();
      }}
    >
      <div className={`relative ${aspect}`}>
        <ViewTransition name={shared ? `film-${video.slug}` : undefined}>
          <Photo id={video.poster} alt="" className="absolute inset-0" imgClassName="img-zoom" sizes={size === "xl" ? "100vw" : "(min-width: 1024px) 40vw, 90vw"} position={video.posterPosition} preload={priority} />
        </ViewTransition>
        {canPreview && (
          <video ref={ref} muted playsInline loop preload="none" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${hover ? "opacity-100" : "opacity-0"}`} aria-hidden>
            {video.source.webm && <source src={video.source.webm} type="video/webm" />}
            {video.source.mp4 && <source src={video.source.mp4} type="video/mp4" />}
          </video>
        )}
        <div className="scrim-b absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
          {series && (
            <p className="label mb-2" style={{ color: series.accent === "#E9DFC9" || series.accent === "#F2EDE2" ? "#F7F2E7" : series.accent }}>
              {series.title} {video.episode ? `· Ep ${video.episode}` : ""}
            </p>
          )}
          <h3 className={`display ${size === "xl" ? "display-l" : size === "l" ? "display-m" : size === "s" ? "text-2xl" : "display-s"}`}>{video.title}</h3>
          {size !== "s" && <p className="mt-2 line-clamp-2 max-w-xl text-sm text-paper/80">{video.dek}</p>}
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-espresso transition-transform duration-500 group-hover:scale-110">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </span>
            <span className="label text-paper/80">{video.runtimeLabel}</span>
          </div>
        </div>
        {progress && !progress.completed && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20" aria-label={`${Math.round((progress.position / progress.duration) * 100)}% watched`}>
            <div className="h-full bg-sunrise" style={{ width: `${(progress.position / progress.duration) * 100}%` }} />
          </div>
        )}
      </div>
    </Link>
  );
}

export function AthleteCard({ athlete, index, tall }: { athlete: Athlete; index?: number; tall?: boolean }) {
  const sport = sportBySlug(athlete.sport);
  return (
    <Link href={`/athletes/${athlete.slug}`} className="group relative block overflow-hidden bg-espresso text-paper">
      <div className={`relative ${tall ? "aspect-[3/4.4]" : "aspect-[3/4]"}`}>
        <ViewTransition name={`athlete-${athlete.slug}`}>
          <Photo id={athlete.portrait} alt={`${athlete.name}, ${athlete.discipline}`} className="absolute inset-0" imgClassName="img-zoom duotone transition-[filter] duration-700 group-hover:[filter:none]" position={athlete.portraitPosition} sizes="(min-width: 1024px) 25vw, 70vw" />
        </ViewTransition>
        <div className="scrim-b absolute inset-0" />
        {index !== undefined && <span className="numeral absolute left-4 top-3 text-5xl text-paper/90">{String(index + 1).padStart(2, "0")}</span>}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="label text-paper/70">
            {sport?.name} · {athlete.tier === "local-legend" ? "Local Legend" : athlete.tier === "creator" ? "Creator" : athlete.tier === "emerging" ? "Emerging" : "Pro"}
          </p>
          <h3 className="display display-s mt-1">{athlete.name}</h3>
          <p className="mt-1 text-sm text-paper/75">{athlete.hometown}</p>
        </div>
      </div>
    </Link>
  );
}

export function StoryCard({ story, variant = "stack" }: { story: Story; variant?: "stack" | "row" | "feature" }) {
  if (variant === "row") {
    return (
      <Link href={`/journal/${story.slug}`} className="group grid grid-cols-[96px_1fr] gap-4 border-t rule py-4 md:grid-cols-[140px_1fr]">
        <Photo id={story.image} alt="" className="aspect-square" imgClassName="img-zoom" sizes="140px" position={story.imagePosition} />
        <div>
          <p className="label text-accent-text">{story.category}</p>
          <h3 className="mt-1 text-lg font-semibold leading-snug group-hover:underline md:text-xl">{story.title}</h3>
          <p className="label mt-2 text-muted">{story.readMinutes} min read</p>
        </div>
      </Link>
    );
  }
  if (variant === "feature") {
    return (
      <Link href={`/journal/${story.slug}`} className="group block">
        <Photo id={story.image} alt="" className="aspect-[4/5] md:aspect-[5/4]" imgClassName="img-zoom" sizes="(min-width:1024px) 50vw, 100vw" />
        <p className="label mt-4 text-accent-text">{story.category} · {story.readMinutes} min</p>
        <h3 className="serif mt-2 text-3xl leading-[1.05] md:text-[2.6rem]">{story.title}</h3>
        <p className="mt-3 max-w-xl text-muted">{story.dek}</p>
      </Link>
    );
  }
  return (
    <Link href={`/journal/${story.slug}`} className="group block">
      <Photo id={story.image} alt="" className="aspect-[4/3]" imgClassName="img-zoom" sizes="(min-width:1024px) 30vw, 80vw" />
      <p className="label mt-3 text-accent-text">{story.category}</p>
      <h3 className="mt-1.5 text-xl font-semibold leading-snug group-hover:underline">{story.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted">{story.dek}</p>
    </Link>
  );
}

export function ProductCard({ product, tone = "default" }: { product: Product; tone?: "default" | "bare" }) {
  const sold = Object.values(product.inventory).every((v) => v <= 0);
  return (
    <div className="group relative">
      <Link href={`/shop/${product.slug}`} className="block">
        <div className={`relative aspect-[4/5] overflow-hidden ${tone === "bare" ? "" : "bg-surface"}`} style={tone === "bare" ? undefined : { background: `linear-gradient(160deg, color-mix(in oklab, ${product.art.bag} 22%, var(--surface)) 0%, var(--surface) 70%)` }}>
          <ProductArt product={product} className="absolute inset-0 h-full w-full p-[8%] transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-2 group-hover:rotate-[-1.5deg]" />
          {product.badge && <span className="label absolute left-3 top-3 bg-paper px-2 py-1 text-ink">{product.badge}</span>}
          {product.provenance === "concept" && <span className="label absolute bottom-3 left-3 text-[10px] text-muted">Concept</span>}
        </div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold leading-snug">{product.title}</h3>
            <p className="mt-0.5 truncate text-sm text-muted">{product.notes?.join(" · ") ?? product.tagline}</p>
          </div>
          <p className="shrink-0 font-semibold tabular-nums">{sold ? <span className="text-muted">Sold out</span> : `$${product.price}`}</p>
        </div>
      </Link>
    </div>
  );
}

const KIND_ICON = { photo: null, video: Film, collection: Images, story: FileText } as const;

export function PostCard({ post, priority }: { post: CommunityPost; priority?: boolean }) {
  const Icon = KIND_ICON[post.kind];
  const tall = post.kind === "video" || post.media.length > 1;
  return (
    <article className="group relative break-inside-avoid">
      <Link href={`/lineup/post/${post.id}`} className="block">
        <div className={`relative overflow-hidden bg-surface-2 ${tall ? "aspect-[4/5]" : post.kind === "story" ? "aspect-[1/1]" : "aspect-[4/4.6]"}`}>
          {post.localImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.localImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <Photo id={post.media[0]} alt={post.caption} className="absolute inset-0" imgClassName="img-zoom" sizes="(min-width:1024px) 25vw, 50vw" preload={priority} />
          )}
          {post.kind === "story" && (
            <div className="absolute inset-0 flex items-end bg-espresso/55 p-4">
              <p className="serif text-xl leading-tight text-paper md:text-2xl">“{post.caption}”</p>
            </div>
          )}
          {Icon && (
            <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-espresso/60 text-paper backdrop-blur" aria-label={post.kind}>
              <Icon className="h-4 w-4" />
            </span>
          )}
          {post.recognition && <span className="label absolute left-3 top-3 bg-sunrise px-2 py-1 text-espresso">{post.recognition}</span>}
        </div>
      </Link>
      <div className="mt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm">
            <span className="font-semibold">@{post.author}</span>
            {/* Region is never shown for members under 18. */}
            {!post.minorAccount && <span className="text-muted"> · {post.region}</span>}
          </p>
          {post.kind !== "story" && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{post.caption}</p>}
        </div>
      </div>
      <div className="mt-2">
        <StokedButton postId={post.id} base={post.stoked} />
      </div>
    </article>
  );
}

export function EventRow({ event, compact = false }: { event: SurEvent; compact?: boolean }) {
  const loc = locationBySlug(event.location);
  const full = event.registered >= event.capacity;
  return (
    <Link href={`/events/${event.slug}`} className={`group grid items-center gap-4 border-t rule py-5 ${compact ? "grid-cols-[56px_1fr]" : "grid-cols-[64px_1fr_auto] md:grid-cols-[110px_1fr_220px_auto] md:gap-8"}`}>
      <div className="text-center">
        <p className="label text-accent-text">{monthShort(event.start)}</p>
        <p className={`numeral ${compact ? "text-5xl" : "text-5xl md:text-7xl"}`}>{dayNum(event.start)}</p>
      </div>
      <div className="min-w-0">
        <p className="label text-muted">
          {event.kind} · {fmtDay(event.start)} {fmtTime(event.start)}
        </p>
        <h3 className={`display mt-1 leading-[0.95] transition-colors group-hover:text-accent-text ${compact ? "text-[1.65rem]" : "text-[1.65rem] md:text-4xl"}`}>{event.title}</h3>
        {!compact && <p className="mt-1.5 line-clamp-1 text-sm text-muted">{event.dek}</p>}
        {compact && <span className={`label mt-2 inline-block rounded-full px-2.5 py-1 ${full ? "border border-current/30" : "bg-sunrise text-espresso"}`}>{full ? "Waitlist" : `${event.capacity - event.registered} spots`}</span>}
      </div>
      {!compact && (
        <div className="hidden md:block">
          <p className="text-sm font-medium">{loc?.shortName}</p>
          <p className="text-sm text-muted">{event.price}</p>
        </div>
      )}
      {!compact && <span className={`label hidden justify-self-end whitespace-nowrap rounded-full px-3 py-1.5 sm:inline-block ${full ? "border border-current/30" : "bg-sunrise text-espresso"}`}>{full ? "Waitlist" : `${event.capacity - event.registered} spots`}</span>}
    </Link>
  );
}

export function AthleteChip({ slug }: { slug: string }) {
  const a = athleteBySlug(slug);
  if (!a) return null;
  return (
    <Link href={`/athletes/${a.slug}`} className="group inline-flex items-center gap-3 pr-2">
      <Photo id={a.portrait} alt="" className="h-11 w-11 rounded-full" sizes="44px" position={a.portraitPosition} />
      <span>
        <span className="block font-semibold leading-tight group-hover:underline">{a.name}</span>
        <span className="label text-muted">{a.discipline}</span>
      </span>
    </Link>
  );
}

export function SavedToggle({ itemKey, label }: { itemKey: string; label: string }) {
  return <SaveButton itemKey={itemKey} label={label} />;
}

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group label-lg inline-flex items-center gap-2">
      <span className="link-u">{children}</span>
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}

export const relativeTime = relative;
