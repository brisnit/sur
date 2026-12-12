import { clock } from "@/lib/format";
import type { Chapter } from "@/lib/types";

export function ChapterList({ chapters }: { chapters: Chapter[] }) {
  return (
    <div className="mt-10 border-t rule pt-6">
      <h2 className="label-lg mb-3">Chapters</h2>
      <ol className="grid gap-2 sm:grid-cols-3">
        {chapters.map((c, i) => (
          <li key={c.at} className="flex items-baseline gap-3 border-t rule pt-2">
            <span className="numeral text-3xl text-muted">{String(i + 1).padStart(2, "0")}</span>
            <span>
              <span className="block font-medium">{c.title}</span>
              <span className="label text-muted">{clock(c.at)}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-muted">Chapter markers appear on the player timeline. Use ← → to skip.</p>
    </div>
  );
}
