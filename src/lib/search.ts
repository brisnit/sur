import { athletes } from "@/content/athletes";
import { challenges } from "@/content/community";
import { events } from "@/content/events";
import type { PhotoId } from "@/content/media";
import { menu } from "@/content/menu";
import { locations, sports } from "@/content/places";
import { products } from "@/content/products";
import { stories } from "@/content/stories";
import { series, videos } from "@/content/watch";

export type SearchHit = { type: string; title: string; subtitle: string; href: string; image?: PhotoId; score: number };

type Doc = Omit<SearchHit, "score"> & { text: string };

let index: Doc[] | null = null;
function build(): Doc[] {
  return [
    ...athletes.map((a) => ({ type: "Athlete", title: a.name, subtitle: `${a.discipline} · ${a.hometown}`, href: `/athletes/${a.slug}`, image: a.portrait, text: `${a.name} ${a.discipline} ${a.hometown} ${a.sport} ${a.ritual.description}` })),
    ...videos.map((v) => ({ type: v.kind === "film" ? "Film" : "Short", title: v.title, subtitle: v.dek, href: v.kind === "film" ? `/watch/${v.slug}` : `/watch/shorts?v=${v.slug}`, image: v.poster, text: `${v.title} ${v.dek} ${v.categories.join(" ")} ${v.series ?? ""} ${v.sport}` })),
    ...series.map((s) => ({ type: "Series", title: s.title, subtitle: s.logline, href: `/watch/series/${s.slug}`, image: s.image, text: `${s.title} ${s.logline}` })),
    ...stories.map((s) => ({ type: "Story", title: s.title, subtitle: `${s.category} · ${s.readMinutes} min read`, href: `/journal/${s.slug}`, image: s.image, text: `${s.title} ${s.dek} ${s.category} ${s.sport}` })),
    ...products.map((p) => ({ type: "Product", title: p.title, subtitle: `${p.categories[0]} · $${p.price}`, href: `/shop/${p.slug}`, text: `${p.title} ${p.tagline} ${p.categories.join(" ")} ${(p.notes ?? []).join(" ")} ${p.origin ?? ""}` })),
    ...events.map((e) => ({ type: "Event", title: e.title, subtitle: `${e.kind} · ${new Date(e.start).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, href: `/events/${e.slug}`, image: e.image, text: `${e.title} ${e.kind} ${e.dek} ${e.venue}` })),
    ...locations.map((l) => ({ type: "Café", title: l.name, subtitle: `${l.address}, ${l.city}`, href: `/locations/${l.slug}`, image: l.image, text: `${l.name} ${l.city} ${l.address} cafe coffee shop` })),
    ...challenges.map((c) => ({ type: "Challenge", title: c.title, subtitle: c.tagline, href: `/lineup/challenges/${c.slug}`, image: c.image, text: `${c.title} ${c.tagline} challenge` })),
    ...sports.map((s) => ({ type: "Sport", title: s.name, subtitle: s.tagline, href: `/sports/${s.slug}`, image: s.image, text: `${s.name} ${s.tagline}` })),
    ...menu.map((m) => ({ type: "Menu", title: m.name, subtitle: `${m.category} · $${m.price.toFixed(2)}`, href: `/order?item=${m.id}`, image: m.image, text: `${m.name} ${m.category} ${m.description} drink order` })),
  ];
}

export function search(query: string, limit = 24): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  index ??= build();
  const terms = q.split(/\s+/);
  return index
    .map((d) => {
      const title = d.title.toLowerCase();
      const text = d.text.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (title.startsWith(t)) score += 6;
        else if (title.includes(t)) score += 4;
        else if (text.includes(t)) score += 1;
        else return { ...d, score: 0 };
      }
      return { ...d, score };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score, type, title, subtitle, href, image }) => ({ score, type, title, subtitle, href, image }));
}
