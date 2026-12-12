/**
 * Placeholder SUR wordmark set in League Gothic with an original sun-over-horizon mark.
 * Replace with Sur's official logo files (SVG) once brand assets are provided — see docs/brand-strategy.md.
 */
export function SunMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <circle cx="24" cy="26" r="11" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M24 6v5M9.9 11.9l3.5 3.5M38.1 11.9l-3.5 3.5M4 26h5M39 26h5" />
      </g>
      <rect x="2" y="27" width="44" height="21" fill="var(--wm-bg, var(--bg))" />
      <path d="M4 32c4 0 4-2.5 8-2.5s4 2.5 8 2.5 4-2.5 8-2.5 4 2.5 8 2.5 4-2.5 8-2.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8 38.5c4 0 4-2.5 8-2.5s4 2.5 8 2.5 4-2.5 8-2.5 4 2.5 8 2.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <SunMark className="h-[1.35em] w-[1.35em]" />
      <span className="display leading-none tracking-[0.04em]" style={{ fontSize: "1.65em" }}>
        Sur
      </span>{" "}
      {!compact && <span className="label hidden translate-y-[1px] opacity-70 sm:inline">Coffee</span>}
    </span>
  );
}
