"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useMemo } from "react";
import { AthleteCard, EventRow, FilmCard, PostCard, ProductCard, StoryCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { ProductArt } from "@/components/product/ProductArt";
import { MaskReveal, Reveal, SplitHeadline } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { athletes } from "@/content/athletes";
import { challenges, communityPosts } from "@/content/community";
import { events } from "@/content/events";
import { locationBySlug, sports } from "@/content/places";
import { productBySlug, products } from "@/content/products";
import { stories, storyBySlug } from "@/content/stories";
import { films, videoBySlug } from "@/content/watch";
import { DaysLeft } from "@/components/ui/DaysLeft";
import { actions, allPosts, useDemo, useHydrated } from "@/lib/store";
import { isPubliclyListed } from "@/lib/visibility";

export function Marquee() {
  const words = ["Watch", "Discover", "Participate", "Connect", "Order", "Shop", "Explore"];
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden border-y border-line-strong bg-sunrise py-3 text-espresso">
      <p className="sr-only">Watch. Discover. Participate. Connect. Order. Shop. Explore.</p>
      <div className="flex w-max animate-marquee motion-reduce:animate-none" aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span key={`${k}-${i}`} className="display flex items-center px-6 text-3xl md:text-4xl">
                {w}.<span className="ml-12 inline-block h-2 w-2 rounded-full bg-espresso" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FeaturedFilm() {
  const film = videoBySlug("south-of-everything")!;
  return (
    <section className="theme-ink" aria-labelledby="featured-film">
      <div className="container-x py-16 md:py-24">
        <SectionHead kicker="Featured film · Sur TV" title="Two boards and no plan past the border" href="/watch" linkLabel="Sur TV" />
        <Reveal className="mt-10">
          <FilmCard video={film} size="xl" />
        </Reveal>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {["cold-water-notes", "first-pour", "gate-drop"].map((slug, i) => (
            <Reveal key={slug} delay={i * 0.08}>
              <FilmCard video={videoBySlug(slug)!} size="s" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Trending() {
  const items = [
    { type: "Film", title: "5:42 AM, San Clemente", href: "/watch/dawn-patrol-san-clemente", meta: "Dawn Patrol · Ep 1" },
    { type: "Coffee", title: "Crooked Tree Holiday Blend", href: "/shop/crooked-tree-holiday-blend", meta: "Back for the season" },
    { type: "Clip of the Week", title: "@salty.marco at dawn", href: "/lineup/post/p01", meta: "412 stoked" },
    { type: "Event", title: "Dawn Patrol Paddle Out", href: "/events/dawn-patrol-paddle-out", meta: "Sat, Dec 19 · San Clemente" },
    { type: "Story", title: "The anatomy of a Dawn Patrol order", href: "/journal/how-to-order-like-kai", meta: "4 min read" },
    { type: "Challenge", title: "Beach Cleanup Challenge", href: "/lineup/challenges/beach-cleanup-challenge", meta: "Double points" },
  ];
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="trending">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead kicker="Right now" title="Trending at Sur" />
          <p className="mt-6 max-w-sm text-muted">What the community is watching, ordering, posting and showing up for this week.</p>
        </div>
        <ol className="lg:col-span-8">
          {items.map((it, i) => (
            <Reveal as="li" key={it.href} delay={i * 0.04}>
              <Link href={it.href} className="group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 border-t rule py-4 md:grid-cols-[5rem_10rem_1fr_auto]">
                <span className="numeral text-5xl text-ink/25 transition-colors group-hover:text-sunrise md:text-6xl">{String(i + 1).padStart(2, "0")}</span>
                <span className="label hidden text-accent-text md:block">{it.type}</span>
                <span>
                  <span className="label block text-accent-text md:hidden">{it.type}</span>
                  <span className="text-xl font-semibold leading-tight group-hover:underline md:text-2xl">{it.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{it.meta}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 opacity-30 transition group-hover:opacity-100" />
              </Link>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function MeetAthletes() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="crew">
      <div className="container-x">
        <SectionHead kicker="Meet the athletes" title="The Sur Crew" href="/athletes" linkLabel="All athletes">
          Pros, local legends and creators — and what they drink before they go. <em>Fictional demonstration profiles.</em>
        </SectionHead>
      </div>
      <div className="snap-row mt-10 gap-3 px-[var(--gutter)] [grid-auto-columns:72%] sm:[grid-auto-columns:42%] lg:[grid-auto-columns:23%]">
        {athletes.map((a, i) => (
          <AthleteCard key={a.slug} athlete={a} index={i} tall={i % 2 === 0} />
        ))}
      </div>
    </section>
  );
}

export function LatestLineup() {
  const s = useDemo();
  const hydrated = useHydrated();
  const posts = useMemo(() => (hydrated ? allPosts(s) : communityPosts).filter(isPubliclyListed).filter((p) => !s.blocked.includes(p.author)).slice(0, 8), [s, hydrated]);
  return (
    <section className="theme-sand py-16 md:py-24" aria-labelledby="lineup">
      <div className="container-x">
        <SectionHead kicker="Latest from The Lineup" title="Every session has a story" href="/lineup" linkLabel="Open The Lineup">
          Beginners, regulars and pros — posting side by side.
        </SectionHead>
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06} className={i % 4 === 1 ? "md:mt-12" : i % 4 === 3 ? "md:mt-6" : ""}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-line-strong pt-6">
          <Link href="/lineup/drop" className="btn btn-ink">
            <Plus className="h-4 w-4" /> Drop a clip
          </Link>
          <p className="text-sm text-muted">Approved posts can be featured on Home, Sur TV and at the cafés.</p>
        </div>
      </div>
    </section>
  );
}

export function CoffeeOfWeek() {
  const p = productBySlug("crooked-tree-holiday-blend")!;
  return (
    <section className="relative overflow-hidden" style={{ background: p.art.bag, color: p.art.label }} aria-labelledby="cotw">
      <div className="container-x grid items-center gap-8 py-16 md:grid-cols-2 md:py-24">
        <div className="relative order-2 md:order-1">
          <p className="label opacity-80">Coffee of the week · {p.provenance === "verified" ? "From the Sur catalog" : "Concept"}</p>
          <h2 id="cotw" className="display display-l mt-4">
            <SplitHeadline text={p.title} />
          </h2>
          <p className="serif mt-4 text-2xl italic opacity-90">{p.tagline}</p>
          <p className="mt-4 max-w-md opacity-85">{p.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tasting notes">
            {p.notes?.map((n) => (
              <li key={n} className="label rounded-full px-3 py-1.5" style={{ boxShadow: `inset 0 0 0 1px ${p.art.label}` }}>
                {n}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn" style={{ background: p.art.label, color: p.art.bag }} onClick={() => actions.addProduct(p.slug, "12 oz · Whole Bean")}>
              Add to bag · ${p.price}
            </button>
            <Link href={`/shop/${p.slug}`} className="btn" style={{ boxShadow: `inset 0 0 0 1px ${p.art.label}` }}>
              Details
            </Link>
          </div>
        </div>
        <Reveal className="order-1 md:order-2" y={60}>
          <ProductArt product={p} className="mx-auto aspect-[4/5] w-[78%] max-w-[460px] drop-shadow-[0_40px_50px_rgba(0,0,0,.35)] md:w-full" />
        </Reveal>
      </div>
      {/* Decorative: rendered via CSS content so it isn't part of the page text. */}
      <span data-text="Wk. 50" className="numeral pointer-events-none absolute -bottom-10 right-4 select-none text-[28vw] opacity-[0.07] before:content-[attr(data-text)] md:text-[18vw]" aria-hidden />
    </section>
  );
}

export function UpcomingEvents() {
  const upcoming = events.filter((e) => !e.recap).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 4);
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="events">
      <SectionHead kicker="Upcoming local events" title="Show up" href="/events" linkLabel="All events" />
      <div className="mt-10 border-b rule">
        {upcoming.map((e) => (
          <EventRow key={e.slug} event={e} />
        ))}
      </div>
    </section>
  );
}

export function Challenges() {
  const open = challenges.filter((c) => c.status === "open").slice(0, 3);
  return (
    <section className="theme-ink py-16 md:py-24" aria-labelledby="challenges">
      <div className="container-x">
        <SectionHead kicker="Adventure challenges" title="Join the challenge" href="/lineup/challenges" linkLabel="All challenges" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {open.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.08}>
              <Link href={`/lineup/challenges/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden">
                <Photo id={c.image} alt="" className="absolute inset-0" imgClassName="img-zoom" sizes="(min-width:768px) 33vw, 100vw" />
                <div className="scrim-full absolute inset-0" />
                <div className="absolute inset-0 flex flex-col justify-between p-5">
                  <DaysLeft deadline={c.deadline} className="label self-start rounded-full bg-paper px-3 py-1.5 text-ink" />
                  <div>
                    <h3 className="display display-s">{c.title}</h3>
                    <p className="mt-2 text-sm text-paper/80">{c.tagline}</p>
                    {c.reward && <p className="label mt-3 text-sunrise">{c.reward}</p>}
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedCafe() {
  const l = locationBySlug("huntington-beach")!;
  return (
    <section className="grid md:grid-cols-2" aria-labelledby="cafe">
      <MaskReveal className="relative aspect-[4/3] md:aspect-auto md:min-h-[640px]">
        <Photo id={l.image} alt="Huntington Beach pier at dusk" className="absolute inset-0" sizes="(min-width:768px) 50vw, 100vw" />
      </MaskReveal>
      <div className="flex flex-col justify-center bg-surface p-[var(--gutter)] py-14 md:p-16">
        <p className="label text-accent-text">Featured café</p>
        <h2 id="cafe" className="display display-l mt-4">
          {l.shortName}
        </h2>
        <p className="serif mt-4 text-2xl italic text-muted">Two blocks to the pier.</p>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-t rule pt-6 text-sm">
          <div>
            <dt className="label text-muted">Address</dt>
            <dd className="mt-1 font-medium">
              {l.address}
              <br />
              {l.city}
            </dd>
          </div>
          <div>
            <dt className="label text-muted">Hours</dt>
            <dd className="mt-1 font-medium">{l.hours}</dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/order?location=${l.slug}`} className="btn btn-primary" onClick={() => actions.setCafeLocation(l.slug)}>
            Order from {l.shortName}
          </Link>
          <Link href={`/locations/${l.slug}`} className="btn btn-ghost">
            Café details
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ApparelDrops() {
  const drops = ["dawn-patrol-crewneck", "sur-x-tenore-hoodie", "dawn-patrol-beanie", "sur-trucker"].map((s) => productBySlug(s)!);
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="drops">
      <SectionHead kicker="New apparel drops" title="Worn in from day one" href="/shop?c=Apparel" linkLabel="Shop apparel" />
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {drops.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.06}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function BehindTheRoast() {
  const story = storyBySlug("first-crack")!;
  return (
    <section className="theme-ink overflow-hidden" aria-labelledby="roast">
      <div className="container-x grid gap-10 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-5 md:pt-10">
          <p className="label text-accent-text">Behind the roast</p>
          <h2 id="roast" className="display display-l mt-4">
            <SplitHeadline text="Twelve minutes. One loud drum." />
          </h2>
          <blockquote className="serif mt-8 border-l-2 border-sunrise pl-5 text-2xl italic leading-snug md:text-3xl">“The roaster has about ninety seconds to make the most important decision of the day.”</blockquote>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/journal/${story.slug}`} className="btn btn-light">
              Read the story
            </Link>
            <Link href="/watch/the-roast-room" className="btn btn-ghost">
              Watch The Roast Room
            </Link>
          </div>
        </div>
        <div className="relative md:col-span-7">
          <MaskReveal className="relative aspect-[4/5] md:aspect-[5/6]">
            <Photo id="coffee-roaster-drum" alt="A coffee roaster drum in a roastery" className="absolute inset-0" sizes="(min-width:768px) 58vw, 100vw" />
          </MaskReveal>
          <Reveal className="absolute -bottom-8 -left-4 w-[46%] md:-left-16" y={80}>
            <Photo id="coffee-green-beans" alt="Green coffee beans spilling from a sack" className="aspect-square shadow-2xl" sizes="30vw" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Journal() {
  const [lead, ...rest] = stories.slice(0, 5);
  return (
    <section className="container-x py-16 md:py-28" aria-labelledby="journal">
      <SectionHead kicker="Sur Journal" title="Stories from the coast" href="/journal" linkLabel="The Journal" />
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <StoryCard story={lead} variant="feature" />
        </Reveal>
        <div className="lg:col-span-5">
          {rest.map((s) => (
            <StoryCard key={s.slug} story={s} variant="row" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CommunitySpotlight() {
  const s = useDemo();
  const hydrated = useHydrated();
  // A member's own post appears here once a moderator awards Clip of the Week.
  const featured = useMemo(() => {
    const list = (hydrated ? allPosts(s) : communityPosts).filter(isPubliclyListed);
    return list.find((p) => p.recognition === "Clip of the Week" && p.author === s.profile.handle) ?? list.find((p) => p.recognition === "Clip of the Week") ?? list[0];
  }, [s, hydrated]);
  return (
    <section className="relative overflow-hidden bg-espresso text-paper" aria-labelledby="spotlight">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/5] lg:aspect-auto lg:min-h-[720px]">
          {featured.localImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={featured.localImage} alt={featured.caption} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <Photo id={featured.media[0]} alt={featured.caption} className="absolute inset-0" sizes="(min-width:1024px) 50vw, 100vw" />
          )}
          <div className="grain absolute inset-0 overflow-hidden" aria-hidden />
        </div>
        <div className="flex flex-col justify-center p-[var(--gutter)] py-14 lg:p-20">
          <p className="label text-sunrise">Community spotlight · {featured.recognition ?? "Featured"}</p>
          <h2 id="spotlight" className="display display-l mt-4">
            Clip of the week
          </h2>
          <p className="serif mt-6 text-3xl italic leading-tight">“{featured.caption}”</p>
          <p className="mt-4 text-paper/75">
            @{featured.author} · {featured.region}
            {featured.credit ? ` · Photo ${featured.credit}` : ""}
          </p>
          <ol className="mt-10 grid grid-cols-4 gap-2 border-t border-white/15 pt-5 text-[11px]" aria-label="From participation to recognition">
            {["Drop a clip", "Reviewed", "Approved", "Featured"].map((step, i) => (
              <li key={step}>
                <span className="numeral block text-3xl text-sunrise">{i + 1}</span>
                <span className="label text-paper/70">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/lineup/post/${featured.id}`} className="btn btn-light">
              See the post
            </Link>
            <Link href="/lineup/drop" className="btn btn-ghost text-paper [--line-strong:rgb(247_242_231/.8)] hover:!bg-paper hover:!text-ink">
              Drop yours
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExploreBySport() {
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="sports">
      <SectionHead kicker="Explore by sport" title="What gets you outside?" href="/sports" linkLabel="All sports" />
      <div className="mt-10 grid grid-cols-2 gap-2 md:grid-cols-5">
        {sports.map((sp, i) => (
          <Reveal key={sp.slug} delay={(i % 5) * 0.04}>
            <Link href={`/sports/${sp.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-espresso">
              <Photo id={sp.image} alt="" className="absolute inset-0 opacity-80 transition-opacity duration-700 group-hover:opacity-100" imgClassName="img-zoom" sizes="(min-width:768px) 20vw, 50vw" />
              <div className="scrim-b absolute inset-0" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-paper">
                <p className="label text-paper/70">{sp.verb}</p>
                <h3 className="display text-4xl md:text-5xl">{sp.name}</h3>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ForYou() {
  const s = useDemo();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const recent = Object.entries(s.watch)
    .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))
    .map(([slug]) => videoBySlug(slug))
    .filter((v) => v?.kind === "film")
    .slice(0, 3);
  const interests = s.profile.interests;
  const recommended = films.filter((f) => interests.includes(f.sport) && !s.watch[f.slug]).slice(0, 3);
  const followedAthletes = s.follows.filter((f) => f.startsWith("athlete:")).map((f) => f.slice(8));
  const fromFollowed = films.filter((f) => f.athletes.some((a) => followedAthletes.includes(a)) && !recommended.includes(f)).slice(0, 3);
  const recs = [...recommended, ...fromFollowed].slice(0, 3);
  const product = products.find((p) => p.slug === s.profile.favoriteProduct);
  return (
    <section className="border-t rule" aria-labelledby="for-you">
      <div className="container-x py-16 md:py-24">
        {recent.length > 0 && (
          <div className="mb-16">
            <SectionHead kicker="Recently watched" title="Pick up where you left off" size="s" href="/profile?tab=history" linkLabel="History" />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {recent.map((v) => (
                <FilmCard key={v!.slug} video={v!} size="s" />
              ))}
            </div>
          </div>
        )}
        <SectionHead kicker="Recommended for you" title={`Because you're into ${interests.slice(0, 2).join(" & ") || "adventure"}`} size="s" href="/onboarding" linkLabel="Tune your interests" />
        <p className="label mt-3 text-muted">Based on your interests{followedAthletes.length ? " and the athletes you follow" : ""}. You can change these anytime.</p>
        <div className="mt-8 grid items-start gap-4 md:grid-cols-4">
          {recs.map((v) => (
            <FilmCard key={v.slug} video={v} size="s" />
          ))}
          {product && (
            <div className="md:col-span-1">
              <ProductCard product={product} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
