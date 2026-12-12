"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, Clapperboard, Coffee, Home, Menu, Search, ShoppingBag, User, Waves, X } from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { Photo } from "@/components/media/Photo";
import { Sheet } from "@/components/ui/Sheet";
import { locationBySlug } from "@/content/places";
import { menuGroups, primaryNav } from "@/lib/nav";
import { actions, activeOrder, orderStage, resolveAuth, useAuthRequest, useDemo, useHydrated } from "@/lib/store";
import { search, type SearchHit } from "@/lib/search";
import { useSafeReducedMotion } from "@/lib/motion";
import { Toaster } from "./Toaster";

const IMMERSIVE = /^\/($|watch\/?$|watch\/(?!shorts)[^/]+$|watch\/series\/|athletes\/[^/]+$|events\/[^/]+$|journal\/[^/]+$|sports\/[^/]+$|locations\/[^/]+$|lineup\/challenges\/[^/]+$|club$|about$)/;

/**
 * The shell never reads the URL at its root, so every route keeps a shared, instantly
 * navigable App Shell. URL-dependent chrome reads usePathname inside its own Suspense boundary.
 * Immersive pages render <Immersive /> and `main` drops its top padding via :has().
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const closeOverlays = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-paper focus:px-4 focus:py-3 focus:text-ink">
        Skip to content
      </a>
      <Suspense fallback={<TopBar pathname="" onMenu={() => setMenuOpen(true)} onSearch={() => setSearchOpen(true)} onDemo={() => setDemoOpen(true)} />}>
        <Routed>
          {(pathname) => (
            <>
              <RouteChange pathname={pathname} onChange={closeOverlays} />
              {!pathname.startsWith("/watch/shorts") && <TopBar pathname={pathname} onMenu={() => setMenuOpen(true)} onSearch={() => setSearchOpen(true)} onDemo={() => setDemoOpen(true)} />}
            </>
          )}
        </Routed>
      </Suspense>
      <main id="main" className="min-h-[100dvh] pb-safe-tab pt-[var(--nav-h)] has-[[data-immersive]]:pt-0 lg:pb-0">
        {children}
      </main>
      <Suspense fallback={<Footer />}>
        <Routed>{(pathname) => (pathname.startsWith("/watch/shorts") ? null : <Footer />)}</Routed>
      </Suspense>
      <Suspense fallback={<TabBar pathname="" />}>
        <Routed>{(pathname) => <TabBar pathname={pathname} />}</Routed>
      </Suspense>
      <Suspense fallback={null}>
        <Routed>{(pathname) => <ActiveOrderPill pathname={pathname} />}</Routed>
      </Suspense>
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <DemoSheet open={demoOpen} onClose={() => setDemoOpen(false)} />
      <AuthSheet />
      <Toaster />
      <div className="paper-grain" aria-hidden />
    </MotionConfig>
  );
}

function useScrollState() {
  const [state, setState] = useState({ scrolled: false, hidden: false });
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const down = y > last + 4;
        const up = y < last - 4;
        setState((s) => ({ scrolled: y > 24, hidden: y > 220 ? (down ? true : up ? false : s.hidden) : false }));
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return state;
}

/** Marks a page as full-bleed: the top bar starts transparent and main loses its top padding. */
export function Immersive() {
  return <span data-immersive hidden />;
}

function Routed({ children }: { children: (pathname: string) => ReactNode }) {
  return <>{children(usePathname())}</>;
}

function RouteChange({ pathname, onChange }: { pathname: string; onChange: () => void }) {
  const [last, setLast] = useState(pathname);
  if (last !== pathname) {
    setLast(pathname);
    onChange();
  }
  return null;
}

function TopBar({ pathname, onMenu, onSearch, onDemo }: { pathname: string; onMenu: () => void; onSearch: () => void; onDemo: () => void }) {
  const immersive = IMMERSIVE.test(pathname);
  const { scrolled, hidden } = useScrollState();
  const s = useDemo();
  const hydrated = useHydrated();
  const bagCount = hydrated ? s.shopCart.reduce((n, l) => n + l.quantity, 0) : 0;
  const transparent = immersive && !scrolled;
  const reduce = useSafeReducedMotion();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,box-shadow] duration-500 ease-[var(--ease-out)] ${
        transparent ? "text-paper" : "bg-canvas/92 text-ink shadow-[0_1px_0_var(--line)] backdrop-blur-md"
      } ${hidden && !reduce ? "-translate-y-full lg:translate-y-0" : ""}`}
      style={{ paddingTop: "var(--safe-t)", ["--wm-bg" as string]: transparent ? "transparent" : "var(--sur-canvas)" }}
    >
      {transparent && <div className="pointer-events-none absolute inset-0 -z-10 h-[140%] bg-gradient-to-b from-black/45 to-transparent" aria-hidden />}
      <div className="container-x flex h-[var(--nav-h)] items-center gap-4">
        <Link href="/" className="-ml-1 flex items-center p-1 text-[15px]" aria-label="Sur home">
          <Wordmark />
        </Link>
        <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Primary">
          {primaryNav.map((item) => {
            const active = item.match(pathname);
            return (
              <Link key={item.href} href={item.href} className={`relative px-3.5 py-2 label-lg transition-opacity ${active ? "opacity-100" : "opacity-70 hover:opacity-100"}`} aria-current={active ? "page" : undefined}>
                {item.href === "/order" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-sunrise" aria-hidden />
                    {item.label}
                  </span>
                ) : (
                  item.label
                )}
                {active && <motion.span layoutId="nav-underline" className="absolute inset-x-3.5 -bottom-0.5 h-[2px] bg-current" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
          <button onClick={onDemo} className={`label mr-1 hidden rounded-full px-2.5 py-1.5 sm:inline-flex ${transparent ? "bg-white/15" : "bg-ink/[0.07]"}`} aria-label="About demo mode">
            <span className="mr-1.5 mt-[3px] h-1.5 w-1.5 animate-pulse rounded-full bg-sunrise" aria-hidden />
            Demo
          </button>
          <IconButton label="Search (⌘K)" onClick={onSearch}>
            <Search className="h-[19px] w-[19px]" />
          </IconButton>
          <Link href="/bag" className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-current/10" aria-label={`Bag, ${bagCount} items`}>
            <ShoppingBag className="h-[19px] w-[19px]" />
            {bagCount > 0 && (
              <motion.span key={bagCount} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="absolute right-1.5 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sunrise px-1 text-[10px] font-bold text-espresso">
                {bagCount}
              </motion.span>
            )}
          </Link>
          <Link href="/profile" className="hidden h-11 w-11 place-items-center rounded-full sm:grid" aria-label="My Sur profile">
            {hydrated && s.signedIn ? <Photo id={s.profile.avatar} alt="" className="h-8 w-8 rounded-full ring-1 ring-current/30" sizes="32px" /> : <User className="h-[19px] w-[19px]" />}
          </Link>
          <IconButton label="Open menu" onClick={onMenu}>
            <Menu className="h-[21px] w-[21px]" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-current/10">
      {children}
    </button>
  );
}

const TAB_ICONS = { "/": Home, "/watch": Clapperboard, "/order": Coffee, "/lineup": Waves, "/shop": ShoppingBag } as const;

function TabBar({ pathname }: { pathname: string }) {
  if (pathname.startsWith("/watch/shorts")) return null;
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-50 lg:hidden" style={{ paddingBottom: "var(--safe-b)" }}>
      <div className="absolute inset-0 bg-canvas/95 shadow-[0_-1px_0_var(--line)] backdrop-blur-md" aria-hidden />
      <ul className="relative mx-auto grid h-[var(--tab-h)] max-w-xl grid-cols-5 items-end px-2">
        {primaryNav.map((item) => {
          const active = item.match(pathname);
          const Icon = TAB_ICONS[item.href];
          if (item.href === "/order") {
            return (
              <li key={item.href} className="flex justify-center">
                <Link href="/order" aria-current={active ? "page" : undefined} className="group relative -top-4 flex flex-col items-center gap-1" aria-label="Order coffee">
                  <span className={`grid h-[60px] w-[60px] place-items-center rounded-full bg-espresso text-paper shadow-[0_10px_24px_-10px_rgba(0,0,0,.7)] ring-[3px] transition-transform duration-300 group-active:scale-95 ${active ? "ring-sunrise" : "ring-canvas"}`}>
                    <Coffee className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <span className={`label text-[10px] ${active ? "text-ink" : "text-muted"}`}>Order</span>
                </Link>
              </li>
            );
          }
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? "page" : undefined} className="relative flex h-[var(--tab-h)] flex-col items-center justify-center gap-1">
                {active && <motion.span layoutId="tab-dot" className="absolute top-2 h-[3px] w-6 rounded-full bg-sunrise" transition={{ type: "spring", stiffness: 520, damping: 38 }} />}
                <Icon className={`h-[22px] w-[22px] transition-colors ${active ? "text-ink" : "text-muted"}`} strokeWidth={active ? 2.1 : 1.7} />
                <span className={`label text-[10px] ${active ? "text-ink" : "text-muted"}`}>{item.label === "The Lineup" ? "Lineup" : item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const STAGE_LABEL = { received: "Order received", preparing: "Being prepared", ready: "Ready for pickup", completed: "Completed", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" } as const;

function ActiveOrderPill({ pathname }: { pathname: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 3000);
    return () => clearInterval(t);
  }, []);
  const order = hydrated ? activeOrder(s, now) : undefined;
  const hide = !order || pathname.startsWith("/order") || pathname.startsWith("/watch/shorts") || pathname.startsWith("/bag");
  const stage = order ? orderStage(order, s.completedOrders, now) : "received";
  return (
    <AnimatePresence>
      {!hide && order && (
        <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="fixed inset-x-0 z-40 flex justify-center px-4 bottom-[calc(var(--tab-h)+var(--safe-b)+12px)] lg:bottom-6 lg:left-6 lg:right-auto lg:justify-start">
          <Link href={`/order/track/${order.id}`} className="theme-ink flex items-center gap-3 rounded-full py-2 pl-2 pr-4 shadow-[0_14px_30px_-14px_rgba(0,0,0,.7)]">
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-sunrise text-espresso">
              <Coffee className="h-4 w-4" />
              {stage !== "ready" && <span className="absolute inset-0 animate-ping rounded-full bg-sunrise/50" aria-hidden />}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">{STAGE_LABEL[stage]}</span>
              <span className="label text-[10px] text-muted">
                {order.number} · {locationBySlug(order.location)?.shortName}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 opacity-60" />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = useSafeReducedMotion();
  const s = useDemo();
  const hydrated = useHydrated();
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="theme-ink fixed inset-0 z-[70] overflow-y-auto"
          initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
          exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="container-x flex h-[var(--nav-h)] items-center justify-between" style={{ marginTop: "var(--safe-t)" }}>
            <Link href="/" onClick={onClose} className="text-[15px]" style={{ ["--wm-bg" as string]: "var(--sur-espresso)" }}>
              <Wordmark />
            </Link>
            <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label="Close menu" autoFocus>
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="container-x grid gap-10 pb-24 pt-6 lg:grid-cols-[1.2fr_2fr] lg:pt-12">
            <nav aria-label="Main sections">
              <p className="label mb-4 text-muted">The Ritual of Adventure</p>
              <ul>
                {primaryNav.map((item, i) => (
                  <motion.li key={item.href} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                    <Link href={item.href} onClick={onClose} className="group flex items-baseline gap-4 border-b rule py-2">
                      <span className="label w-6 text-muted">0{i + 1}</span>
                      <span className="display display-m transition-colors group-hover:text-sunrise">{item.label}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
              {menuGroups.map((g, gi) => (
                <motion.div key={g.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 + gi * 0.06 }}>
                  <p className="label mb-3 text-muted">{g.title}</p>
                  <ul className="space-y-2.5">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={onClose} className="block">
                          <span className="link-u text-[1.05rem] font-medium">{l.label}</span>
                          <span className="block text-xs text-muted">{l.hint}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
              <div className="col-span-2 border-t rule pt-6 md:col-span-4">
                {hydrated && s.signedIn ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-muted">Signed in as {s.profile.name} (demo member)</span>
                    <button onClick={() => actions.signOut()} className="btn btn-ghost btn-sm">
                      Sign out
                    </button>
                  </div>
                ) : (
                  <button onClick={() => actions.signIn()} className="btn btn-primary btn-sm">
                    Sign in (demo)
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const hits: SearchHit[] = search(q);
  const suggestions = ["Dawn Patrol", "oat latte", "Kai", "cleanup", "decaf", "Laguna", "skate"];
  return (
    <Sheet open={open} onClose={onClose} title="Search Sur" variant="full" hideTitle>
      <div className="mx-auto max-w-3xl pt-16 md:pt-24">
        <label htmlFor="global-search" className="label text-muted">
          Search films, athletes, coffee, events
        </label>
        <div className="mt-3 flex items-center gap-3 border-b-2 border-ink pb-3">
          <Search className="h-6 w-6 shrink-0" />
          <input
            id="global-search"
            data-autofocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="What are you looking for?"
            className="display display-s w-full bg-transparent outline-none placeholder:text-ink/25"
            autoComplete="off"
          />
        </div>
        {q.length < 2 ? (
          <div className="mt-8 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button key={s} className="chip" onClick={() => setQ(s)}>
                {s}
              </button>
            ))}
          </div>
        ) : hits.length === 0 ? (
          <p className="mt-10 text-muted">Nothing for “{q}”. Try a sport, a drink or a café.</p>
        ) : (
          <ul className="mt-6 divide-y divide-[var(--line)]" aria-label="Search results">
            {hits.map((h) => (
              <li key={h.href + h.title}>
                <Link href={h.href} onClick={onClose} className="group flex items-center gap-4 py-3">
                  {h.image ? <Photo id={h.image} alt="" className="h-14 w-14 shrink-0" sizes="56px" /> : <span className="grid h-14 w-14 shrink-0 place-items-center bg-surface-2 label">{h.type.slice(0, 2)}</span>}
                  <span className="min-w-0 flex-1">
                    <span className="label text-accent-text">{h.type}</span>
                    <span className="block truncate font-semibold group-hover:underline">{h.title}</span>
                    <span className="block truncate text-sm text-muted">{h.subtitle}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 opacity-40 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Sheet>
  );
}

function DemoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="You're exploring a demo">
      <div className="space-y-4 text-[0.95rem]">
        <p>This is a working concept for Sur Coffee. Everything is clickable, but nothing here is live:</p>
        <ul className="space-y-2.5">
          {[
            ["Payments", "Checkout runs in sandbox mode. No card is charged and no café receives your order."],
            ["People", "Athletes and community members are fictional. No real sponsorships are implied."],
            ["Content", "Films, events, challenges and the café menu are demonstration content."],
            ["Conditions", "Surf reports show labeled sample data unless a live provider is configured."],
            ["Your data", "Interactions are saved only in this browser."],
            ["Verified", "Café addresses and hours, plus coffee names and prices, came from surcoffee.com (Dec 2026)."],
          ].map(([k, v]) => (
            <li key={k} className="grid grid-cols-[110px_1fr] gap-3 border-t rule pt-2.5">
              <span className="label pt-1 text-muted">{k}</span>
              <span>{v}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <button className="btn btn-ink" onClick={() => { actions.reset(); onClose(); }}>
            Reset demo data
          </button>
          <Link href="/credits" onClick={onClose} className="btn btn-ghost">
            Media credits
          </Link>
          <Link href="/admin" onClick={onClose} className="btn btn-ghost">
            Staff portal
          </Link>
        </div>
      </div>
    </Sheet>
  );
}

function AuthSheet() {
  const req = useAuthRequest();
  return (
    <Sheet open={Boolean(req)} onClose={() => resolveAuth(false)} title="Join the Ritual">
      <div className="space-y-5">
        <p className="lede">{req?.reason}</p>
        <p className="text-sm text-muted">Browsing, watching and shopping never need an account. Members can save, follow, post, RSVP and earn Ritual Club points.</p>
        <button data-autofocus className="btn btn-primary w-full" onClick={() => resolveAuth(true)}>
          Continue as demo member
        </button>
        <p className="text-xs text-muted">Production sign-in uses Supabase Auth with email magic links, Apple and Google. Under-18 members get private-by-default profiles.</p>
      </div>
    </Sheet>
  );
}

function Footer() {
  return (
    <footer className="theme-ink pb-safe-tab relative overflow-hidden lg:pb-0">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="display display-l leading-[0.82]">
            The ritual
            <br />
            of adventure.
          </p>
          <p className="mt-6 max-w-sm text-sm text-muted">Craft coffee and specialty cafés in Southern California. Doing good from crop to cup since 2015.</p>
        </div>
        {menuGroups.slice(0, 3).map((g) => (
          <div key={g.title}>
            <p className="label mb-4 text-muted">{g.title}</p>
            <ul className="space-y-2">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-u text-sm">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-x flex flex-col gap-3 border-t rule py-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
        <p>Concept demonstration. Not affiliated with any athlete shown. Photography &amp; film are openly licensed — <Link className="underline" href="/credits">see credits</Link>.</p>
        <p className="flex gap-4">
          <Link href="/guidelines" className="link-u">Community Guidelines</Link>
          <Link href="/about" className="link-u">About</Link>
          <a href="https://www.instagram.com/surcoffee" className="link-u" rel="noopener noreferrer" target="_blank">Instagram</a>
        </p>
      </div>
    </footer>
  );
}
