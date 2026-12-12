/**
 * Sur Coffee Roasters logo (official artwork supplied by Sur, cleaned to a transparent mask in
 * public/brand/sur-logo.png). Rendered as a CSS mask so it takes the current text color and
 * works on every theme: ink on canvas, paper over film and on espresso.
 *
 * Size it with height (e.g. `h-8`); width follows the lockup's aspect ratio.
 */
export const LOGO_ASPECT = 2400 / 536;

export function Logo({ className = "", label = "Sur Coffee Roasters" }: { className?: string; label?: string | null }) {
  return (
    <span
      className={`inline-block shrink-0 bg-current align-middle ${className}`}
      style={{
        aspectRatio: `${LOGO_ASPECT}`,
        maskImage: "url(/brand/sur-logo.png)",
        WebkitMaskImage: "url(/brand/sur-logo.png)",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
