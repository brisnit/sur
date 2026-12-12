# Brand strategy & research

## 1. What we verified about Sur (surcoffee.com, read 2026-12-11)

Only facts we could read on the public site are stated as fact. Everything else in the app is labeled demo, concept or proposed.

| Topic | Finding | Source page |
|---|---|---|
| Mission | "Our mission as a company is to do as much good as possible from farm to cup while helping people experience and enjoy high-quality, freshly roasted specialty coffee." | /pages/who-are-we |
| Origin story | In 2015 four friends from San Diego went to Oaxaca, Mexico, to meet coffee farmers "and hopefully find some surf"; they began roasting in a garage in Southern California. Founders are not named on the pages read. | /pages/who-are-we |
| Themes | "Doing Good From Crop to Cup", direct trade, giving back (water projects, youth mentorship, schools) | homepage, bag art |
| "Ritual of Adventure" | A **product** name (Ritual of Adventure Instant Blend, $12), not a published tagline. We use it as the app's creative platform, not as a claimed slogan. | homepage |
| Cafés | San Clemente (118 S El Camino Real, 6–5), Huntington Beach (214 5th St #102, 6–4), Bashams Surf Shop with Lost Surfboards (213 Calle de Los Molinos, 7–3), OB Beans, Ocean Beach (4879 Newport Ave, 6–5), Laguna Beach (1391 S Coast Hwy Unit A, 6–4; the homepage said "Now Open" while the cafés page called it the "next" location, so the app flags it) | /pages/our-cafes |
| Ordering | Café orders via Square Online (`surcoffee.square.site`); retail on Shopify; gift cards on Square | homepage, cafés |
| Coffees | Gaviota House Blend, Dawn Patrol (dark), Uppers (espresso), Middles (half-caf), Lowers (Swiss Water decaf), Crooked Tree Holiday Blend, El Salvador Himalaya Candy, Hawaiian Ka'u, Buena Onda Mexico, Ritual of Adventure Instant, Roaster's Club subscription | homepage product cards |
| Partners seen | Tenore (co-branded hoodie and tee), Fellow (brewing gear collection), Lost Surfboards (Bashams café) | homepage, cafés |
| Supplied by Sur | Official logo (Sur Coffee Roasters lockup), added 2026-12-11. Cleaned to a transparent mask at `public/brand/`; the original files are in `public/icons/` | n/a |
| Not verifiable | Brand colors, fonts, café menu and prices, subscription discount and frequencies, full catalog (rate-limited) | n/a |

**Packaging colorways** visible in product imagery (Gaviota green, Dawn Patrol orange, Uppers blue, Lowers yellow) are the basis of the app palette. Exact brand hex values were not available, so tokens are our interpretation and should be replaced with official values.

## 2. What we borrowed from action-sports media, and what we didn't

The brief points at Red Bull's media model. We studied its public **information architecture** (redbull.com, redbull.tv) and took structural lessons only:

- **Content and commerce in separate lanes.** Media is browsed by rails (live, featured, by sport, films and documentaries, shows); commerce lives elsewhere.
- **Event discovery cards carry status.** Each card shows a status ("Registrations open", "Past event"), date, place and sport tag; recaps link to video.
- **Editorial cards are lightweight:** category tag, read time, image, headline.

What Sur does differently: commerce is the ritual, not a side lane. Films link to the coffee in them, athletes share an order you can place, and events award passport stamps. **No Red Bull visual identity, assets, layouts, copy or code were used.** Apart from Sur's own logo, the look (League Gothic, packaging colors, paper grain) is original to this build.

## 3. Positioning

**Sur is the coffee you drink before you go outside.** Not an energy brand and not a lifestyle catalog. It's a ritual (before), an adventure (during) and a community (after), with a café at each end.

- **Audience:** surfers, skaters, riders and early risers in coastal Southern California, plus people who'd like to be one of them. Members from 16 up, so youth protections are part of the product, not an afterthought.
- **Promise:** every visit to the app should end in something real: a coffee, a session, an RSVP, a post, a stamp.
- **Proof:** cafés people can walk into, coffee from named farms, films about real mornings, a community that is moderated and kind.

## 4. Voice

- Short, warm and concrete: "Coffee at 6. Paddle out at 6:30." Not "Join us for an unforgettable experience."
- Locals' language without gatekeeping. We explain lineup etiquette instead of assuming it.
- Honest about demo status, in plain words: "Sandbox order — nothing is charged."
- No hype about danger. We never reward risk, and challenge copy carries safety notes.

## 5. Creative direction

- **Typography:** League Gothic for condensed display (posters, numerals, stamps), Inter Tight for reading, Instrument Serif italic for the human voice (quotes, ledes), IBM Plex Mono for labels and data.
- **Color:** a warm paper canvas by day and espresso by night, with packaging colors as accents. Sunrise orange is the single call to action.
- **Imagery:** real light at the edges of the day, water-level angles, grain. Openly licensed photography only, every frame credited.
- **Motion:** confident and physical (mask reveals, sticky scenes, spring stamps), and always optional (reduced motion is honored everywhere).
- **Signature moments:** the hero film, "Drink what they drink", the passport stamp spring, STOKED, and the animated order tracker.

## 6. Open brand questions for Sur

1. Brand colors and type, to replace our interpretation. An SVG of the logo, and an approved app icon or symbol (the current icon uses the SUR letters from the logo).
2. Whether "The Ritual of Adventure" may be used as a platform line, beyond its use as a product name.
3. Real athlete relationships. None are represented; the data model requires a verified partnership before any real athlete can be published.
4. The café menu and prices, from Square Catalog.
5. Roaster's Club terms (frequencies, discount) to replace the demo 10%.
