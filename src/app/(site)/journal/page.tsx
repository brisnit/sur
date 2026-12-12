import type { Metadata } from "next";
import { StoryCard } from "@/components/cards";
import { Reveal } from "@/components/ui/Reveal";
import { stories } from "@/content/stories";

export const metadata: Metadata = { title: "Sur Journal", description: "Stories from the coast: coffee, surf, community and the people who make Sur." };

export default function JournalPage() {
  const sorted = [...stories].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [lead, second, third, ...rest] = sorted;
  const categories = [...new Set(stories.map((s) => s.category))];
  return (
    <div className="container-x pb-20 pt-10">
      <header className="border-b border-line-strong pb-8">
        <p className="label text-accent-text">Sur Journal · Est. 2015</p>
        <h1 className="display display-xl mt-3 leading-[0.8]">The Journal</h1>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label="Sections">
          {categories.map((c) => (
            <li key={c} className="label text-muted">
              {c}
            </li>
          ))}
        </ul>
      </header>
      <div className="grid gap-10 py-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          <StoryCard story={lead} variant="feature" />
        </Reveal>
        <div className="space-y-10 lg:col-span-4">
          <StoryCard story={second} />
          <StoryCard story={third} />
        </div>
      </div>
      <div className="grid gap-x-6 gap-y-12 border-t border-line-strong pt-10 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((s, i) => (
          <Reveal key={s.slug} delay={(i % 3) * 0.05}>
            <StoryCard story={s} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
