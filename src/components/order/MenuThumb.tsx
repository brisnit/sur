import { Photo } from "@/components/media/Photo";
import type { MenuItem } from "@/lib/types";

const tileColors: Record<string, string> = {
  Pastries: "bg-lowers text-espresso",
  Breakfast: "bg-sunrise text-espresso",
  "Grab & Go": "bg-seafoam text-espresso",
  "Whole Bean": "bg-kelp text-paper",
};

/** Photo when we have licensed imagery, otherwise a typographic tile (no fake food photos). */
export function MenuThumb({ item, className = "" }: { item: MenuItem; className?: string }) {
  if (item.image) return <Photo id={item.image} alt="" className={`overflow-hidden ${className}`} sizes="160px" />;
  const initials = item.name
    .replace(/—.*/, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <div className={`grid place-items-center overflow-hidden ${tileColors[item.category] ?? "bg-sand text-espresso"} ${className}`} aria-hidden>
      <span className="display text-[2.4rem] leading-none">{initials}</span>
    </div>
  );
}
