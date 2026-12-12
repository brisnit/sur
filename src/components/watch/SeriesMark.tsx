import type { Series } from "@/lib/types";

/** Each Sur TV series has its own typographic identity inside the Sur system. */
export function SeriesMark({ series, size = "m" }: { series: Series; size?: "l" | "m" | "s" }) {
  const big = size === "l" ? "display-xl" : size === "m" ? "display-l" : "display-s";
  switch (series.treatment) {
    case "sunrise":
      return (
        <span className="relative inline-block">
          <span className="absolute -top-[0.25em] left-[0.1em] aspect-[2/1] w-[1.1em] rounded-t-full" style={{ background: series.accent, fontSize: size === "l" ? "clamp(4rem,15vw,15rem)" : "clamp(2rem,6vw,5rem)" }} aria-hidden />
          <span className={`display ${big} relative`}>{series.title}</span>
        </span>
      );
    case "serif":
      return <span className={`serif italic leading-[0.9] ${size === "l" ? "text-[clamp(3.5rem,11vw,10rem)]" : size === "m" ? "text-[clamp(2.6rem,6vw,5.5rem)]" : "text-4xl"}`}>{series.title.toLowerCase()}</span>;
    case "neon":
      return (
        <span className={`display ${big}`} style={{ color: series.accent, textShadow: `0 0 18px ${series.accent}88, 0 0 2px ${series.accent}` }}>
          {series.title}
        </span>
      );
    case "earth":
      return (
        <span className={`display ${big} inline-block px-[0.15em]`} style={{ background: series.accent, color: series.ink }}>
          {series.title}
        </span>
      );
    case "mono":
      return <span className={`font-mono font-semibold uppercase tracking-[0.18em] ${size === "l" ? "text-[clamp(2rem,6vw,5rem)]" : size === "m" ? "text-[clamp(1.6rem,3.6vw,3rem)]" : "text-xl"}`}>{series.title}</span>;
    case "numeral":
      return (
        <span className="inline-flex items-end gap-[0.15em]">
          <span className={`numeral ${size === "l" ? "text-[clamp(6rem,20vw,18rem)]" : size === "m" ? "text-[clamp(4rem,10vw,8rem)]" : "text-6xl"}`} style={{ color: series.accent }}>
            1+
          </span>
          <span className={`display ${size === "l" ? "display-l" : "display-s"} pb-[0.12em]`}>{series.title}</span>
        </span>
      );
    case "classic":
    default:
      return (
        <span className="inline-flex flex-col items-start">
          <span className="label mb-1 border-y border-current px-1 py-0.5">Sur TV presents</span>
          <span className={`display ${big}`}>{series.title.replace(/^The /, "")}</span>
        </span>
      );
  }
}
