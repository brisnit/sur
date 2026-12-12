import type { Product } from "@/lib/types";

/**
 * Original illustrated packshots. These are NOT reproductions of Sur's real packaging —
 * they use each product's colorway as a stand-in until official product photography is synced
 * from Shopify (see docs/integrations.md).
 */
const r2 = (n: number) => Math.round(n * 100) / 100;

function Motif({ motif, color, x = 200, y = 250, s = 1 }: { motif: Product["art"]["motif"]; color: string; x?: number; y?: number; s?: number }) {
  const t = `translate(${x} ${y}) scale(${s})`;
  switch (motif) {
    case "sun":
      return (
        <g transform={t} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
          <circle r="34" fill={color} stroke="none" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={r2(Math.cos(a) * 46)} y1={r2(Math.sin(a) * 46)} x2={r2(Math.cos(a) * 62)} y2={r2(Math.sin(a) * 62)} />;
          })}
        </g>
      );
    case "wave":
      return (
        <g transform={t} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">
          <path d="M-70 10 C-50 -30 -10 -50 20 -40 C45 -32 50 -8 30 0 C15 6 5 -8 15 -16" />
          <path d="M-70 30 C-40 20 -20 40 0 30 C20 20 40 40 70 30" />
          <path d="M-70 50 C-40 40 -20 60 0 50 C20 40 40 60 70 50" />
        </g>
      );
    case "mountain":
      return (
        <g transform={t} fill={color}>
          <path d="M-75 40 L-25 -35 L5 5 L25 -20 L75 40 Z" />
          <circle cx="40" cy="-45" r="12" />
        </g>
      );
    case "palm":
      return (
        <g transform={t} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">
          <path d="M0 55 C4 20 6 -5 0 -30" />
          <path d="M0 -30 C-25 -50 -50 -45 -62 -30 M0 -30 C25 -52 50 -46 62 -32 M0 -30 C-12 -55 -8 -70 4 -78 M0 -30 C-30 -30 -45 -10 -48 5 M0 -30 C30 -30 46 -10 50 4" />
          <circle r="34" cy="-30" fill={color} opacity="0.18" stroke="none" />
        </g>
      );
    case "moon":
      return (
        <g transform={t}>
          <circle r="40" fill={color} />
          <circle r="36" cx="18" cy="-10" fill="var(--pa-bg)" />
        </g>
      );
    case "star":
      return (
        <g transform={t} fill={color}>
          <path d="M0 -50 L12 -14 L50 -14 L19 8 L31 45 L0 22 L-31 45 L-19 8 L-50 -14 L-12 -14 Z" />
        </g>
      );
    case "leaf":
      return (
        <g transform={t} fill={color}>
          <path d="M0 50 C-50 20 -45 -35 0 -55 C45 -35 50 20 0 50 Z" />
          <path d="M0 45 L0 -45" stroke="var(--pa-bg)" strokeWidth="4" />
        </g>
      );
    case "bird":
    default:
      return (
        <g transform={t} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">
          <path d="M-60 0 C-40 -24 -18 -24 0 2 C18 -24 40 -24 60 0" />
          <path d="M-30 30 C-20 18 -10 18 0 30 C10 18 20 18 30 30" opacity="0.7" />
        </g>
      );
  }
}

const split = (title: string) => {
  const words = title.replace(/^Sur Coffee x /, "").split(" ");
  if (words.length <= 2) return [words.join(" ")];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
};

export function ProductArt({ product, className = "" }: { product: Pick<Product, "title" | "art" | "kind" | "roast" | "notes">; className?: string }) {
  const { bag, label, ink, motif } = product.art;
  const lines = split(product.title);
  const display = { fontFamily: "var(--font-league), Impact, sans-serif", textTransform: "uppercase" as const };
  const mono = { fontFamily: "var(--font-plex), monospace", letterSpacing: "0.14em" };
  const style = { ["--pa-bg" as string]: label };

  if (product.kind === "apparel") {
    return (
      <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
        <path d="M120 70 L165 50 C180 70 220 70 235 50 L280 70 L345 130 L310 175 L285 155 L285 440 L115 440 L115 155 L90 175 L55 130 Z" fill={bag} />
        <path d="M165 50 C180 70 220 70 235 50" fill="none" stroke={label} strokeOpacity="0.25" strokeWidth="5" />
        <Motif motif={motif} color={label} x={200} y={215} s={0.75} />
        <text x="200" y="320" textAnchor="middle" fill={label} style={{ ...display, fontSize: 40 }}>
          SUR
        </text>
        <text x="200" y="350" textAnchor="middle" fill={label} opacity="0.7" style={{ ...mono, fontSize: 11 }}>
          RITUAL OF ADVENTURE
        </text>
      </svg>
    );
  }
  if (product.kind === "hat") {
    return (
      <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
        <path d="M80 300 C80 170 320 170 320 300 Z" fill={bag} />
        <path d="M60 300 L340 300 C350 300 360 320 340 330 C260 345 140 345 60 330 C40 320 50 300 60 300 Z" fill={bag} style={{ filter: "brightness(0.85)" }} />
        <rect x="150" y="215" width="100" height="62" rx="4" fill={label} />
        <Motif motif={motif} color={ink} x={200} y={246} s={0.38} />
        <circle cx="200" cy="178" r="6" fill={label} opacity="0.6" />
      </svg>
    );
  }
  if (product.kind === "mug") {
    return (
      <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
        <path d="M110 150 L290 150 L280 390 C280 405 270 410 255 410 L145 410 C130 410 120 405 120 390 Z" fill={bag} stroke={ink} strokeOpacity="0.15" strokeWidth="3" />
        <path d="M288 200 C350 200 350 320 282 320" fill="none" stroke={bag} strokeWidth="22" />
        <ellipse cx="200" cy="150" rx="90" ry="12" fill={ink} opacity="0.12" />
        <Motif motif={motif} color={label} x={200} y={260} s={0.75} />
        <text x="200" y="365" textAnchor="middle" fill={label} style={{ ...display, fontSize: 30 }}>
          SUR
        </text>
      </svg>
    );
  }
  if (product.kind === "card") {
    return (
      <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
        <rect x="50" y="150" width="300" height="190" rx="10" fill={bag} transform="rotate(-6 200 245)" />
        <g transform="rotate(-6 200 245)">
          <Motif motif={motif} color={ink} x={110} y={210} s={0.45} />
          <text x="80" y="315" fill={ink} style={{ ...display, fontSize: 44 }}>
            GIFT CARD
          </text>
          <text x="320" y="190" textAnchor="end" fill={ink} style={{ ...mono, fontSize: 12 }}>
            SUR COFFEE
          </text>
        </g>
      </svg>
    );
  }
  if (product.kind === "gear") {
    return (
      <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
        <rect x="95" y="120" width="210" height="280" rx="6" fill={bag} />
        <rect x="95" y="120" width="210" height="44" fill={ink} opacity="0.1" />
        <Motif motif={motif} color={label} x={200} y={260} s={0.8} />
        <text x="200" y="370" textAnchor="middle" fill={label} style={{ ...display, fontSize: 26 }}>
          {lines[0]}
        </text>
      </svg>
    );
  }
  if (product.kind === "box") {
    return (
      <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
        <path d="M95 150 L285 150 L325 120 L135 120 Z" fill={bag} style={{ filter: "brightness(0.93)" }} />
        <path d="M285 150 L325 120 L325 390 L285 420 Z" fill={bag} style={{ filter: "brightness(0.82)" }} />
        <rect x="95" y="150" width="190" height="270" fill={bag} stroke={ink} strokeOpacity="0.12" />
        <Motif motif={motif} color={ink} x={190} y={235} s={0.55} />
        <text x="190" y="315" textAnchor="middle" fill={ink} style={{ ...display, fontSize: 30 }}>
          RITUAL OF
        </text>
        <text x="190" y="345" textAnchor="middle" fill={ink} style={{ ...display, fontSize: 30 }}>
          ADVENTURE
        </text>
        <text x="190" y="385" textAnchor="middle" fill={ink} opacity="0.7" style={{ ...mono, fontSize: 10 }}>
          SPECIALTY INSTANT
        </text>
      </svg>
    );
  }
  // bag / bundle
  const isBundle = product.kind === "bundle";
  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.title} illustration`} style={style}>
      {isBundle && (
        <>
          <path d="M60 110 L170 110 L178 420 L52 420 Z" fill="#D9652B" transform="rotate(-8 115 265)" />
          <path d="M230 110 L340 110 L348 420 L222 420 Z" fill="#2E5E9E" transform="rotate(8 285 265)" />
        </>
      )}
      <path d="M118 78 L282 78 L292 440 C292 448 286 452 278 452 L122 452 C114 452 108 448 108 440 Z" fill={isBundle ? "#2F5B45" : bag} />
      <path d="M118 78 L282 78 L283 108 L117 108 Z" fill="#000" opacity="0.14" />
      <path d="M117 92 L283 92" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="4 5" />
      <rect x="132" y="150" width="136" height="230" fill={label} />
      <Motif motif={motif} color={ink} x={200} y={212} s={0.55} />
      <text x="200" y="168" textAnchor="middle" fill={ink} style={{ ...mono, fontSize: 9 }}>
        SUR COFFEE
      </text>
      {lines.map((l, i) => (
        <text key={i} x="200" y={292 + i * 34 - (lines.length - 1) * 8} textAnchor="middle" fill={ink} style={{ ...display, fontSize: l.length > 11 ? 26 : 32 }}>
          {l}
        </text>
      ))}
      <text x="200" y="368" textAnchor="middle" fill={ink} opacity="0.75" style={{ ...mono, fontSize: 8.5 }}>
        {(product.roast ? `${product.roast} roast` : "Roasted in SoCal").toUpperCase()}
      </text>
      <path d="M108 440 C150 446 250 446 292 440" stroke="#000" strokeOpacity="0.15" strokeWidth="3" fill="none" />
    </svg>
  );
}
