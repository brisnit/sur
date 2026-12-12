import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AthleteCard, EventRow, FilmCard, PostCard, ProductCard, StoryCard } from "@/components/cards";
import { Stamp } from "@/components/club/Stamp";
import { Logo } from "@/components/brand/Logo";
import { athletes } from "@/content/athletes";
import { stamps } from "@/content/club";
import { communityPosts } from "@/content/community";
import { events } from "@/content/events";
import { products } from "@/content/products";
import { stories } from "@/content/stories";
import { videos } from "@/content/watch";

export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

/** Hex palette mirrored from globals.css so contrast can be computed at build time. */
const palette: { name: string; token: string; hex: string; use: string }[] = [
  { name: "Canvas", token: "--sur-canvas", hex: "#efe7d6", use: "Default page background" },
  { name: "Paper", token: "--sur-paper", hex: "#f7f2e7", use: "Cards, sheets" },
  { name: "Bone", token: "--sur-bone", hex: "#e4d9c3", use: "Image placeholders" },
  { name: "Sand", token: "--sur-sand", hex: "#d3bf98", use: "Passport, sand sections" },
  { name: "Espresso", token: "--sur-espresso", hex: "#15110d", use: "Dark surfaces, film" },
  { name: "Ink", token: "--sur-ink", hex: "#1b1612", use: "Body text" },
  { name: "Sunrise", token: "--sur-sunrise", hex: "#e0612f", use: "Primary action (fills only)" },
  { name: "Rust", token: "--sur-rust", hex: "#b0421c", use: "Accent text on light" },
  { name: "Pacific", token: "--sur-pacific", hex: "#1f4d6e", use: "Water, conditions" },
  { name: "Seafoam", token: "--sur-seafoam", hex: "#a8cbb7", use: "Open-now, tints" },
  { name: "Kelp", token: "--sur-kelp", hex: "#2f5b45", use: "Success, confirmed" },
  { name: "Uppers", token: "--sur-uppers", hex: "#2e5e9e", use: "Product colorway" },
  { name: "Lowers", token: "--sur-lowers", hex: "#e3b23c", use: "Waitlist, caution" },
];

function lum(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-14">
      <h2 className="label-lg mb-8 text-accent-text">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystem() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_SHOW_DESIGN_SYSTEM !== "true") notFound();
  return (
    <main id="main" className="container-x pb-24 pt-12">
      <header className="pb-12">
        <p className="label text-muted">Sur · development reference</p>
        <h1 className="display display-l mt-3">Design system</h1>
        <p className="lede mt-4 max-w-2xl text-muted">Tokens, type and components as they ship. Hidden in production builds. The written rationale lives in docs/design-system.md.</p>
        <nav aria-label="Sections" className="mt-8 flex flex-wrap gap-2">
          {["brand", "color", "type", "controls", "cards", "stamps", "motion"].map((s) => (
            <a key={s} href={`#${s}`} className="chip">
              {s}
            </a>
          ))}
        </nav>
      </header>

      <Section id="brand" title="Brand">
        <div className="flex flex-wrap items-center gap-10">
          <Logo className="h-14" />
          <span className="rounded-sm bg-espresso p-6 text-paper">
            <Logo className="h-14" />
          </span>
          <span className="rounded-sm bg-sunrise p-6 text-espresso">
            <Logo className="h-14" />
          </span>
        </div>
        <p className="mt-4 max-w-xl text-sm text-muted">Sur Coffee Roasters logo, official artwork supplied by Sur. One mask, any ink: it takes the current text color.</p>
      </Section>

      <Section id="color" title="Color · WCAG contrast">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {palette.map((c) => {
            const onCanvas = contrast(c.hex, "#efe7d6");
            const onDark = contrast(c.hex, "#15110d");
            return (
              <li key={c.token} className="overflow-hidden rounded-sm border border-line">
                <div className="h-24" style={{ background: c.hex }} />
                <div className="p-3 text-sm">
                  <p className="font-semibold">{c.name}</p>
                  <p className="font-mono text-xs text-muted">
                    {c.token} · {c.hex}
                  </p>
                  <p className="mt-1 text-xs">{c.use}</p>
                  <p className="mt-2 font-mono text-[11px]">
                    vs canvas {onCanvas.toFixed(2)} {onCanvas >= 4.5 ? "AA" : onCanvas >= 3 ? "AA large" : "—"}
                    <br />
                    vs espresso {onDark.toFixed(2)} {onDark >= 4.5 ? "AA" : onDark >= 3 ? "AA large" : "—"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="type" title="Typography">
        <div className="space-y-6">
          <p className="display display-xl">Show up.</p>
          <p className="display display-l">The ritual of adventure</p>
          <p className="display display-m">Dawn patrol, San Clemente</p>
          <p className="display display-s">Cold water notes</p>
          <p className="serif text-4xl italic">Coffee first. Then the coast.</p>
          <p className="lede max-w-2xl">Lede — Inter Tight at 17–20px for introductions and decks. Body copy stays at 16px with 1.6 line height.</p>
          <p className="label">Label — IBM Plex Mono 11px, tracked 0.14em</p>
          <p className="numeral text-7xl">1,243</p>
        </div>
      </Section>

      <Section id="controls" title="Controls">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary">
            Primary
          </button>
          <button type="button" className="btn btn-ink">
            Ink
          </button>
          <button type="button" className="btn btn-ghost">
            Ghost
          </button>
          <button type="button" className="btn btn-primary btn-sm">
            Small
          </button>
          <button type="button" className="btn btn-ink" disabled>
            Disabled
          </button>
          <span className="rounded-sm bg-espresso p-3">
            <button type="button" className="btn btn-light">
              Light
            </button>
          </span>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed="true">
            Selected
          </button>
          <button type="button" className="chip" aria-pressed="false">
            Chip
          </button>
          <button type="button" className="chip" aria-pressed="false">
            Surf
          </button>
        </div>
        <div className="mt-6 grid max-w-xl gap-4">
          <label className="block">
            <span className="label mb-1.5 block">Field</span>
            <input className="field" placeholder="Placeholder" />
          </label>
          <label className="block">
            <span className="label mb-1.5 block">Invalid field</span>
            <input className="field" aria-invalid="true" defaultValue="not-an-email" />
            <span className="mt-1 block text-sm text-rust">Enter a valid email.</span>
          </label>
        </div>
      </Section>

      <Section id="cards" title="Cards">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <FilmCard video={videos[0]} size="m" />
          <AthleteCard athlete={athletes[0]} index={0} />
          <ProductCard product={products[0]} />
          <PostCard post={communityPosts[0]} />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <StoryCard story={stories[0]} variant="row" />
          <ul>
            <EventRow event={events[0]} />
          </ul>
        </div>
      </Section>

      <Section id="stamps" title="Passport stamps">
        <div className="flex flex-wrap gap-6">
          {stamps.slice(0, 6).map((s, i) => (
            <Stamp key={s.id} def={s} collected={i % 3 !== 2} size={110} rotate={(i % 2 ? 1 : -1) * 4} />
          ))}
        </div>
      </Section>

      <Section id="motion" title="Motion tokens">
        <dl className="grid gap-3 font-mono text-sm sm:grid-cols-2">
          {[
            ["--ease-out", "cubic-bezier(0.16, 1, 0.3, 1) — entrances, reveals"],
            ["--ease-in-out", "cubic-bezier(0.65, 0, 0.35, 1) — page transitions"],
            ["--ease-spring", "cubic-bezier(0.34, 1.56, 0.64, 1) — stamps, STOKED"],
            ["--dur-1 / 2 / 3 / 4", "120 / 240 / 420 / 720ms"],
            ["Reduced motion", "MotionConfig reducedMotion=user; parallax, marquee and autoplay off"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-sm border border-line p-3">
              <dt className="font-semibold">{k}</dt>
              <dd className="text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}
