import type { StampDef } from "@/lib/types";

const GLYPHS: Record<StampDef["glyph"], string> = {
  sun: "M30 62 a20 20 0 0 1 40 0 Z M50 30 v-8 M28 40 l-6 -5 M72 40 l6 -5 M20 62 h-8 M80 62 h8",
  wave: "M18 58 q8 -14 16 0 t16 0 t16 0 t16 0 M18 70 q8 -14 16 0 t16 0 t16 0 t16 0",
  pier: "M14 52 h72 M22 52 v22 M38 52 v22 M54 52 v22 M70 52 v22 M30 52 v-12 h16 v12",
  palm: "M50 76 q-2 -22 4 -40 M54 36 q-14 -8 -26 2 M54 36 q12 -10 26 -2 M54 36 q-8 4 -14 16 M54 36 q10 4 14 16",
  bean: "M50 28 c-16 0 -22 18 -18 32 c4 14 18 18 26 10 c10 -10 10 -42 -8 -42 Z M42 34 q12 14 2 34",
  board: "M50 18 c10 14 12 44 0 66 c-12 -22 -10 -52 0 -66 Z M50 28 v46",
  mountain: "M14 74 l22 -34 l12 16 l10 -12 l28 30 Z",
  star: "M50 22 l8 20 l22 2 l-17 14 l6 22 l-19 -12 l-19 12 l6 -22 l-17 -14 l22 -2 Z",
};

/** Original passport-stamp artwork. Collected stamps are inked; missing ones are a dashed outline. */
export function Stamp({ def, collected, size = 120, rotate = 0 }: { def: StampDef; collected: boolean; size?: number; rotate?: number }) {
  const c = collected ? def.color : "currentColor";
  const frame =
    def.shape === "circle" ? (
      <>
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="40" strokeWidth="1.2" />
      </>
    ) : def.shape === "hex" ? (
      <>
        <path d="M50 4 L90 27 L90 73 L50 96 L10 73 L10 27 Z" />
        <path d="M50 11 L84 31 L84 69 L50 89 L16 69 L16 31 Z" strokeWidth="1.2" />
      </>
    ) : def.shape === "square" ? (
      <>
        <rect x="6" y="6" width="88" height="88" rx="6" />
        <rect x="12" y="12" width="76" height="76" rx="3" strokeWidth="1.2" />
      </>
    ) : (
      <>
        <path d="M6 20 h88 v18 a10 10 0 0 0 0 24 v18 h-88 v-18 a10 10 0 0 0 0 -24 Z" />
        <path d="M14 26 h72" strokeWidth="1.2" strokeDasharray="3 3" />
      </>
    );
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: `rotate(${rotate}deg)` }} role="img" aria-label={`${def.title} stamp${collected ? "" : " (not yet collected)"}`} className={collected ? "" : "opacity-25"}>
      <defs>
        <filter id={`ink-${def.id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={def.id.length} />
          <feDisplacementMap in="SourceGraphic" scale={collected ? 2.2 : 0} />
        </filter>
      </defs>
      <g fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={collected ? undefined : "4 4"} filter={collected ? `url(#ink-${def.id})` : undefined}>
        {frame}
        <path d={GLYPHS[def.glyph]} strokeWidth="3.2" transform="translate(0 -6) scale(1)" />
      </g>
      <text x="50" y={def.shape === "ticket" ? 74 : 82} textAnchor="middle" fill={c} style={{ font: "400 11px var(--font-league), sans-serif", letterSpacing: "0.08em" }}>
        {def.title.toUpperCase()}
      </text>
    </svg>
  );
}
