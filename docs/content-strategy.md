# Content strategy

## Pillars

| Pillar | What it is | Where it lives | Ends in |
|---|---|---|---|
| **The Ritual** | Coffee as the start of the day: origins, brewing, the café counter | Journal, product pages, the coffee finder | An order or a bag |
| **The Session** | Films and stories from surfing, skating, BMX, trail and more | Sur TV, athlete pages, sports hubs | "Drink what they drink", saving a film |
| **The Lineup** | Members' own mornings, moderated | /lineup, challenges | A post, STOKED, a follow |
| **The Gathering** | Paddle-outs, film nights, cuppings, cleanups | /events, café pages | An RSVP and a passport stamp |
| **Doing good** | Sur's crop-to-cup mission, cleanups, youth clinics | About, events, journal | Showing up |

## Inventory in this build

13 films, 20 shorts and 7 series; 8 athletes; 12 members; 12 journal stories; 23 products; 29 menu items; 5 cafés; 9 events; 7 challenges; 30 community posts; 10 sports; 16 stamps; 6 rewards. Media: 80 openly licensed photographs and 6 video clips, every one credited in `ATTRIBUTION.md` and on `/credits`.

## What's real and what's demo

| Content | Status | How it's labeled |
|---|---|---|
| Café names, addresses, hours | Real (from surcoffee.com) | Hours need confirming with Sur; Laguna carries a "confirm opening status" note |
| Coffee names (15 products) | Real names; descriptions and prices written for the demo | Site-wide demonstration notice; prices to sync from Shopify |
| Apparel and gear (8 products) | Concepts | "Concept product" label |
| Athletes | **Fictional** | "Demo" chip on every profile, card and shared order |
| Films and series | Demo productions built from licensed stock | "Demo footage" note, plus credits |
| Community posts and members | Fictional | "Demo" markers and a demonstration-content note |
| Events | Demo dates and formats | "Demo" markers on cards and detail pages |
| Conditions | Sample by default; live Open-Meteo optional | "Sample conditions" or source credit |
| Rewards and points | **Proposed** | "Proposed program" on the Club page; "Proposed value — pending approval" on challenges |

## Editorial rules

1. **Safety first.** No challenge, reward or feature rewards size, speed, distance, danger or trespass. Challenge briefs include safety notes, and reports include "Unsafe or reckless behavior".
2. **Protect spots.** Location tags are regions ("North County", "Ocean Beach"), never pins. Exact coordinates and URLs are rejected in the database. Uploads are re-encoded to strip EXIF and GPS.
3. **Youth.** Members under 18 get no location tag, no hometown shown and limited comments. They can't register for 18+ events or redeem adults-only rewards.
4. **Rights.** Members confirm they own a clip and that anyone in it agreed. We credit the filmer and athlete on every post.
5. **Real people.** A real athlete only appears with a verified partnership. Their quotes, orders and products need their sign-off.
6. **Voice.** Short, warm and specific. See [brand-strategy.md](brand-strategy.md).

## Publishing workflow (production)

1. An **Editor** drafts a film, story or event (`status = draft`) and attaches media from the asset library with rights metadata.
2. A second Editor or an Administrator reviews it, then publishes (`content.publish`). Scheduled publishing uses `published_at`.
3. Community posts go **pending → approved / changes requested / rejected**, handled by a **Community Moderator** in `/admin/moderation`. Only approved posts are public.
4. Recognition ("Clip of the Week", "Local Legend", "First Wave", etc.) and Staff Pick apply only to approved posts. They award proposed points once per post, capped weekly.
5. Every action is written to the audit log.

## Calendar (suggested)

- **Weekly:** one short (Morning Ritual), one Lineup feature, one challenge update.
- **Monthly:** one film or series episode, one café event per location, one origin story.
- **Seasonal:** holiday blend drop (Crooked Tree), the winter Film Night, a spring cleanup series.
