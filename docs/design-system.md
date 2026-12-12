# Design system

The live reference runs at **`/design-system`** in development. It's hidden in production unless `NEXT_PUBLIC_SHOW_DESIGN_SYSTEM=true`, and it renders every token, the type scale, controls, cards and stamps, with contrast computed from the palette.

Source of truth: `src/app/globals.css` (tokens and utilities) and `src/components/**`.

## Tokens

### Color

| Token | Hex | Role |
|---|---|---|
| `--sur-canvas` | `#efe7d6` | Default page background |
| `--sur-paper` | `#f7f2e7` | Cards, sheets, the member card |
| `--sur-bone` / `--sur-sand` | `#e4d9c3` / `#d3bf98` | Placeholders; sand sections (passport, shop hero) |
| `--sur-espresso` | `#15110d` | Dark surfaces, film, admin chrome |
| `--sur-ink` | `#1b1612` | Body text |
| `--sur-sunrise` | `#e0612f` | **The** primary action fill. Text on it is espresso (5.3:1) |
| `--sur-rust` | `#b0421c` | Accent text on light surfaces |
| `--sur-pacific` / `--sur-seafoam` | `#1f4d6e` / `#a8cbb7` | Water, conditions, open-now |
| `--sur-kelp` | `#2f5b45` | Success and confirmed states |
| `--sur-uppers` / `--sur-lowers` | `#2e5e9e` / `#e3b23c` | Packaging colorways; Lowers also marks waitlists |

Semantic tokens (`--bg`, `--surface`, `--fg`, `--muted`, `--line`, `--line-strong`, `--accent`, `--accent-text`) are remapped by theme classes:

- `:root`: light editorial.
- `.theme-ink`: espresso surfaces for film and hero moments.
- `.theme-sand`: sand sections. It resets every foreground token, so it's safe to nest inside `.theme-ink`. Accent text becomes `#7f2e12` (5.1:1 on sand).

Never put sunrise text on a light surface. Use `text-accent-text`.

### Type

| Utility | Font | Use |
|---|---|---|
| `display`, `display-xl … display-xs` | League Gothic, uppercase, fluid `clamp()` sizes | Headlines, posters |
| `serif` | Instrument Serif (italic) | Quotes, ledes, human moments |
| `lede` | Inter Tight 17–20px | Intros |
| body | Inter Tight 16px / 1.6 | Reading |
| `label`, `label-lg` | IBM Plex Mono 11/13px, tracked caps | Metadata, kickers, controls |
| `numeral` | League Gothic, tabular | Points, prices, dates |

### Spacing, layout and motion

- `container-x`: responsive gutter, `clamp(1rem, 3.2vw, 2.5rem)`. Nav height is 64px and the mobile tab bar is 68px plus the safe area.
- Easing: `--ease-out` (entrances), `--ease-in-out` (transitions), `--ease-spring` (stamps, STOKED). Durations are 120/240/420/720ms.
- Breakpoints are Tailwind defaults plus `xs` (400px) and `3xl` (1792px). Every key page is captured at 375, 390, 430, 768, 1024, 1440 and 1920 (`npm run test:screens`).

## Components

| Component | File | Notes |
|---|---|---|
| Buttons | `btn`, `btn-primary`, `btn-ink`, `btn-ghost`, `btn-light`, `btn-sm` | 44px minimum height; sunrise is reserved for the one main action |
| Chips | `chip` | Selected state comes from `aria-pressed`, `aria-selected` or `data-active` (use `data-active` on links) |
| Fields | `field` | `aria-invalid` styles errors; errors are linked with `aria-describedby` |
| Cards | `src/components/cards.tsx` | FilmCard, AthleteCard, StoryCard, ProductCard, PostCard, EventRow, AthleteChip |
| Photo | `src/components/media/Photo.tsx` | Every image goes through it so it's traceable to the attribution registry |
| Sheet | `src/components/ui/Sheet.tsx` | Bottom sheet on mobile, dialog on desktop; focus trap, Escape, scroll lock |
| Reveal / MaskReveal / Parallax / SplitHeadline | `src/components/ui/Reveal.tsx` | All respect reduced motion; SplitHeadline exposes its text through `sr-only` |
| Stamp | `src/components/club/Stamp.tsx` | Four shapes, eight glyphs, spring-in on collect |
| VideoPlayer | `src/components/video/VideoPlayer.tsx` | Chapters, captions, keyboard shortcuts, resume, stills mode |

## Accessibility rules

- WCAG 2.2 AA, tested with axe on 25 pages at desktop and mobile (`tests/e2e/a11y.spec.ts`). Serious and critical violations fail the build.
- Visible focus ring: a 2px sunrise outline.
- Touch targets are at least 24px (most are 44px). Map pins that would overlap are spaced apart so each stays a full-size target.
- `MotionConfig reducedMotion="user"`. Parallax, marquee, hero autoplay and the hero's word-by-word reveal all stop under reduced motion.
- Decorative text renders through CSS `content` or `aria-hidden`; meaningful text is never only an image.
