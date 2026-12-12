"use client";

/**
 * Demonstration persistence layer.
 *
 * Every member-specific interaction (cart, orders, follows, uploads, RSVPs, rewards...) goes through
 * `actions` below. In production each action maps 1:1 to a Supabase table write guarded by RLS
 * (see docs/architecture.md → "Demo store ↔ backend mapping"). In demo mode the state lives in
 * localStorage on this device only.
 */
import { useSyncExternalStore } from "react";
import { athletes } from "@/content/athletes";
import { stampById, stamps as stampDefs } from "@/content/club";
import { challengeBySlug, communityPosts, seededPendingPosts } from "@/content/community";
import { eventBySlug } from "@/content/events";
import type { PhotoId } from "@/content/media";
import { productBySlug } from "@/content/products";
import { clubConfig, rewardsCatalog } from "@/content/club";
import { cafeTotals, shopTotals, toCartLine } from "./pricing";
import { award, balanceOf, redeem, type LedgerEntry } from "./rewards";
import type {
  CafeCartLine,
  CafeOrder,
  Comment,
  CommunityPost,
  DrinkSelection,
  PostStatus,
  RecognitionLabel,
  Role,
  ShopCartLine,
  ShopOrder,
  SportSlug,
  Subscription,
  Visibility,
} from "./types";
import { sanitizeRegion } from "./visibility";

const KEY = "sur-demo-v2";

export type Profile = {
  name: string;
  handle: string;
  hometown: string;
  bio: string;
  interests: SportSlug[];
  favoriteLocation: string;
  favoriteProduct?: string;
  avatar: PhotoId;
  isMinor: boolean;
  publicFields: { hometown: boolean; interests: boolean; favoriteCafe: boolean; favoriteDrink: boolean; clips: boolean; following: boolean };
  notificationPrefs: { orders: boolean; events: boolean; community: boolean; drops: boolean; films: boolean };
};

export type FavoriteOrder = { id: string; name: string; selection: DrinkSelection };
export type Registration = { eventSlug: string; at: string; status: "registered" | "waitlist"; checkedIn?: boolean };
export type WatchEntry = { position: number; duration: number; updatedAt: string; completed: boolean };
export type Notice = { id: string; title: string; body: string; href: string; at: string; read: boolean };
export type ModerationRecord = { status: PostStatus; note?: string; recognition?: RecognitionLabel; staffPick?: boolean; by: string; at: string };
export type AuditEntry = { id: string; at: string; actor: string; role: string; action: string; target: string; note?: string };
/** Operational switches staff flip from /admin. Each change is authorized by /api/admin/ops first. */
export type Ops = {
  rsvpClosed: string[];
  orderingPaused: string[];
  cafeNotices: Record<string, string>;
  rewardsPaused: string[];
  campaignsLive: string[];
  suspended: string[];
  roleGrants: Record<string, Role>;
};
export type Report = { id: string; postId: string; reason: string; at: string; status: "open" | "resolved" };

export type DemoState = {
  version: 1;
  signedIn: boolean;
  onboarded: boolean;
  profile: Profile;
  cafeLocation: string;
  fulfillment: "pickup" | "scheduled" | "delivery";
  cafeCart: CafeCartLine[];
  shopCart: ShopCartLine[];
  orders: CafeOrder[];
  completedOrders: string[];
  shopOrders: ShopOrder[];
  favorites: FavoriteOrder[];
  saved: string[];
  follows: string[];
  stoked: string[];
  comments: Record<string, Comment[]>;
  myPosts: CommunityPost[];
  moderation: Record<string, ModerationRecord>;
  audit: AuditEntry[];
  reports: Report[];
  blocked: string[];
  registrations: Registration[];
  challengeEntries: { challenge: string; postId: string; at: string }[];
  watch: Record<string, WatchEntry>;
  ledger: LedgerEntry[];
  stamps: { id: string; at: string }[];
  subscriptions: Subscription[];
  notifications: Notice[];
  redemptions: { rewardId: string; at: string; code: string }[];
  ops: Ops;
};

const daysAgo = (n: number, h = 7) => new Date(Date.UTC(2026, 11, 11 - n, h + 8, 12)).toISOString();

export const initialState: DemoState = {
  version: 1,
  signedIn: true,
  onboarded: true,
  profile: {
    name: "Mark Bell",
    handle: "markbell",
    hometown: "San Clemente, CA",
    bio: "Iced oat latte loyalist. Weekend longboarder.",
    interests: ["surf", "coffee", "travel"],
    favoriteLocation: "san-clemente",
    favoriteProduct: "gaviota-house-blend",
    avatar: "coast-sunrise-glass",
    isMinor: false,
    publicFields: { hometown: true, interests: true, favoriteCafe: true, favoriteDrink: true, clips: true, following: false },
    notificationPrefs: { orders: true, events: true, community: true, drops: true, films: false },
  },
  cafeLocation: "san-clemente",
  fulfillment: "pickup",
  cafeCart: [],
  shopCart: [],
  orders: [
    {
      id: "o-seed-2",
      number: "SUR-1038",
      location: "san-clemente",
      fulfillment: "pickup",
      lines: [toCartLine({ menuItemId: "iced-latte", size: "12oz", temperature: "iced", milk: "oat", shots: 2, sweetness: "regular", quantity: 1 }, "seed-l2")],
      subtotal: 6.35,
      tax: 0.49,
      tip: 1,
      discount: 0,
      total: 7.84,
      placedAt: daysAgo(1),
      status: "completed",
      mode: "sandbox",
      pointsEarned: 64,
    },
    {
      id: "o-seed-1",
      number: "SUR-1021",
      location: "san-clemente",
      fulfillment: "pickup",
      lines: [
        toCartLine({ menuItemId: "iced-latte", size: "12oz", temperature: "iced", milk: "oat", shots: 2, sweetness: "regular", quantity: 1 }, "seed-l1"),
        toCartLine({ menuItemId: "breakfast-burrito", quantity: 1 }, "seed-l1b"),
      ],
      subtotal: 17.85,
      tax: 1.38,
      tip: 2,
      discount: 0,
      total: 21.23,
      placedAt: daysAgo(4),
      status: "completed",
      mode: "sandbox",
      pointsEarned: 179,
    },
  ],
  completedOrders: ["o-seed-1", "o-seed-2"],
  shopOrders: [],
  favorites: [{ id: "fav-usual", name: "My usual", selection: { menuItemId: "iced-latte", size: "12oz", temperature: "iced", milk: "oat", shots: 2, sweetness: "regular", syrups: [], ice: "regular", quantity: 1 } }],
  saved: ["video:cold-water-notes", "story:lena-shapes"],
  follows: ["athlete:lena-brandt", "member:oceangirl.ash"],
  stoked: [],
  comments: {},
  myPosts: [],
  moderation: {},
  audit: [],
  reports: [],
  blocked: [],
  registrations: [],
  challengeEntries: [],
  watch: { "first-pour": { position: 12, duration: 25, updatedAt: daysAgo(2), completed: false } },
  ledger: [
    { id: "l_seed1", key: "order:SUR-1021", points: 179, reason: "Café order SUR-1021", at: daysAgo(4) },
    { id: "l_seed2", key: "order:SUR-1038", points: 64, reason: "Café order SUR-1038", at: daysAgo(1) },
    { id: "l_seed3", key: "cafe:san-clemente", points: 150, reason: "First visit: San Clemente", at: daysAgo(40) },
    { id: "l_seed4", key: "cafe:laguna-beach", points: 150, reason: "First visit: Laguna Beach", at: daysAgo(21) },
    { id: "l_seed5", key: "subscription:sub-seed", points: 250, reason: "Started a subscription", at: daysAgo(30) },
    { id: "l_seed6", key: "challenge:thirty-days-outside", points: 300, reason: "Challenge: Thirty Days Outside", at: daysAgo(41) },
  ],
  stamps: [
    { id: "stamp-cafe-san-clemente", at: daysAgo(40) },
    { id: "stamp-cafe-laguna-beach", at: daysAgo(21) },
    { id: "stamp-thirty-days", at: daysAgo(41) },
  ],
  subscriptions: [{ id: "sub-seed", productSlug: "gaviota-house-blend", bagSize: "12 oz", grind: "Pour Over", quantity: 1, frequencyWeeks: 2, nextShipment: "2026-12-18", status: "active", pricePerShipment: 17.1 }],
  notifications: [
    { id: "n1", title: "New episode: Dawn Patrol", body: "5:42 AM, San Clemente is live on Sur TV.", href: "/watch/dawn-patrol-san-clemente", at: daysAgo(3), read: false },
    { id: "n2", title: "Lena Brandt posted", body: "A new story: 104 boards and none for sale.", href: "/journal/lena-shapes", at: daysAgo(14), read: false },
    { id: "n3", title: "Subscription ships Dec 18", body: "Gaviota House Blend · Pour Over grind.", href: "/profile?tab=subscriptions", at: daysAgo(1), read: true },
  ],
  redemptions: [],
  ops: { rsvpClosed: [], orderingPaused: [], cafeNotices: {}, rewardsPaused: [], campaignsLive: [], suspended: [], roleGrants: {} },
};

// ————— store core —————
let state: DemoState = initialState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === 1) state = { ...initialState, ...parsed };
    }
  } catch {
    /* corrupted storage → start fresh */
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked (private mode) — keep in memory */
  }
}

function set(updater: (s: DemoState) => DemoState) {
  load();
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  load();
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => initialState;

export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** True after hydration — use to avoid flashing server defaults for member-specific UI. */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export const getState = () => getSnapshot();

// ————— toasts —————
export type Toast = { id: number; title: string; body?: string; href?: string; action?: string; tone?: "default" | "success" | "warn" };
let toasts: Toast[] = [];
const toastListeners = new Set<() => void>();
let toastId = 0;
const NO_TOASTS: Toast[] = [];
export function toast(t: Omit<Toast, "id">) {
  const id = ++toastId;
  toasts = [...toasts.slice(-2), { id, ...t }];
  toastListeners.forEach((l) => l());
  setTimeout(() => dismissToast(id), 4200);
}
export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  toastListeners.forEach((l) => l());
}
export function useToasts() {
  return useSyncExternalStore(
    (cb) => {
      toastListeners.add(cb);
      return () => toastListeners.delete(cb);
    },
    () => toasts,
    () => NO_TOASTS,
  );
}

// ————— auth gate —————
let authRequest: { reason: string; resolve: () => void } | null = null;
const authListeners = new Set<() => void>();
export function useAuthRequest() {
  return useSyncExternalStore(
    (cb) => {
      authListeners.add(cb);
      return () => authListeners.delete(cb);
    },
    () => authRequest,
    () => null,
  );
}
/** Runs `fn` immediately for members; otherwise asks the guest to sign in first. */
export function requireMember(reason: string, fn: () => void) {
  if (getState().signedIn) return fn();
  authRequest = { reason, resolve: fn };
  authListeners.forEach((l) => l());
}
export function resolveAuth(signIn: boolean) {
  const req = authRequest;
  authRequest = null;
  authListeners.forEach((l) => l());
  if (signIn) {
    actions.signIn();
    req?.resolve();
  }
}

// ————— helpers —————
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;
const now = () => new Date().toISOString();

function withAward(s: DemoState, key: string, points: number, reason: string): DemoState {
  const res = award(s.ledger, { key, points, reason });
  if (res.awarded) toast({ title: `+${points} Ritual points`, body: reason, tone: "success", href: "/club" });
  return { ...s, ledger: res.ledger };
}

function withStamp(s: DemoState, stampId: string): DemoState {
  if (s.stamps.some((x) => x.id === stampId) || !stampById(stampId)) return s;
  return { ...s, stamps: [...s.stamps, { id: stampId, at: now() }] };
}

/** Effective moderation status for any post (seeded or member-submitted). */
export function effectivePost(s: DemoState, p: CommunityPost): CommunityPost {
  const m = s.moderation[p.id];
  return m ? { ...p, status: m.status, recognition: m.recognition ?? p.recognition, staffPick: m.staffPick ?? p.staffPick } : p;
}

export function allPosts(s: DemoState): CommunityPost[] {
  return [...s.myPosts, ...seededPendingPosts, ...communityPosts].map((p) => effectivePost(s, p));
}

export const isSaved = (s: DemoState, key: string) => s.saved.includes(key);
export const isFollowing = (s: DemoState, key: string) => s.follows.includes(key);

/** Order progress is derived from elapsed time (accelerated for the demo). */
export function orderStage(o: CafeOrder, completed: string[], t = Date.now()): CafeOrder["status"] {
  if (completed.includes(o.id) || o.status === "completed") return o.fulfillment === "delivery" ? "delivered" : "completed";
  const elapsed = (t - new Date(o.placedAt).getTime()) / 1000;
  if (elapsed < 15) return "received";
  if (elapsed < 45) return "preparing";
  if (o.fulfillment === "delivery") return elapsed < 90 ? "out_for_delivery" : "delivered";
  return "ready";
}

export function activeOrder(s: DemoState, t = Date.now()) {
  return s.orders.find((o) => {
    const stage = orderStage(o, s.completedOrders, t);
    return stage !== "completed" && stage !== "delivered" && t - new Date(o.placedAt).getTime() < 3 * 3600_000;
  });
}

/** Rewards involving in-person meetups with adults are never offered to members under 18. */
export const ADULT_ONLY_REWARDS: string[] = ["r-meetup"];

// ————— actions —————
export const actions = {
  reset() {
    set(() => initialState);
    toast({ title: "Demo data reset", body: "Everything is back to the starting state." });
  },
  signIn() {
    set((s) => ({ ...s, signedIn: true }));
    toast({ title: "Signed in as Mark Bell", body: "Demo member account." });
  },
  signOut() {
    set((s) => ({ ...s, signedIn: false }));
    toast({ title: "Signed out", body: "You can keep browsing and shopping as a guest." });
  },
  updateProfile(p: Partial<Profile>) {
    set((s) => ({ ...s, profile: { ...s.profile, ...p } }));
  },
  completeOnboarding(p: { interests: SportSlug[]; favoriteLocation?: string; favoriteProduct?: string }) {
    set((s) => ({
      ...s,
      onboarded: true,
      cafeLocation: p.favoriteLocation ?? s.cafeLocation,
      profile: { ...s.profile, interests: p.interests.length ? p.interests : s.profile.interests, favoriteLocation: p.favoriteLocation ?? s.profile.favoriteLocation, favoriteProduct: p.favoriteProduct ?? s.profile.favoriteProduct },
    }));
  },

  // café
  setCafeLocation(slug: string) {
    set((s) => ({ ...s, cafeLocation: slug }));
  },
  setFulfillment(f: DemoState["fulfillment"]) {
    set((s) => ({ ...s, fulfillment: f }));
  },
  addDrink(selection: DrinkSelection, opts: { silent?: boolean } = {}) {
    const line = toCartLine(selection, uid("line"));
    set((s) => ({ ...s, cafeCart: [...s.cafeCart, line] }));
    if (!opts.silent) toast({ title: `${line.label} added`, body: line.detail, href: "/order/checkout", action: "Checkout" });
    return line;
  },
  replaceDrink(lineId: string, selection: DrinkSelection) {
    const line = toCartLine(selection, lineId);
    set((s) => ({ ...s, cafeCart: s.cafeCart.map((l) => (l.lineId === lineId ? line : l)) }));
    toast({ title: `${line.label} updated`, body: line.detail });
    return line;
  },
  updateDrinkQty(lineId: string, quantity: number) {
    set((s) => ({
      ...s,
      cafeCart: quantity <= 0 ? s.cafeCart.filter((l) => l.lineId !== lineId) : s.cafeCart.map((l) => (l.lineId === lineId ? { ...l, selection: { ...l.selection, quantity } } : l)),
    }));
  },
  clearCafeCart() {
    set((s) => ({ ...s, cafeCart: [] }));
  },
  saveFavorite(selection: DrinkSelection, name: string) {
    set((s) => ({ ...s, favorites: [{ id: uid("fav"), name, selection }, ...s.favorites].slice(0, 8) }));
    toast({ title: "Saved to favorites", body: name });
  },
  removeFavorite(id: string) {
    set((s) => ({ ...s, favorites: s.favorites.filter((f) => f.id !== id) }));
  },
  placeCafeOrder(opts: { tipRate: number; promo?: string; useReward?: boolean; scheduledFor?: string; address?: string; customerName?: string }): CafeOrder | null {
    const s0 = getState();
    if (!s0.cafeCart.length) return null;
    if (s0.ops.orderingPaused.includes(s0.cafeLocation)) {
      toast({ title: "Ordering is paused at this café", body: "Choose another café to continue.", tone: "warn" });
      return null;
    }
    const rewardCredit = opts.useReward ? Math.min(...s0.cafeCart.map((l) => l.unitPrice)) : 0;
    const totals = cafeTotals(s0.cafeCart, { tipRate: opts.tipRate, promo: opts.promo, rewardCredit, delivery: s0.fulfillment === "delivery" });
    const number = `SUR-${1043 + s0.orders.length}`;
    const order: CafeOrder = {
      id: uid("o"),
      number,
      location: s0.cafeLocation,
      fulfillment: s0.fulfillment,
      scheduledFor: opts.scheduledFor,
      customerName: opts.customerName?.slice(0, 40) ?? (s0.signedIn ? s0.profile.name : undefined),
      deliveryAddress: s0.fulfillment === "delivery" ? opts.address?.slice(0, 160) : undefined,
      lines: s0.cafeCart,
      subtotal: totals.subtotal,
      tax: totals.tax,
      tip: totals.tip,
      discount: totals.discount,
      total: totals.total,
      placedAt: now(),
      status: "received",
      mode: "sandbox",
      pointsEarned: Math.round((totals.subtotal - totals.discount) * clubConfig.pointsPerDollarCafe),
    };
    set((s) => {
      let n: DemoState = { ...s, orders: [order, ...s.orders], cafeCart: [] };
      if (opts.useReward) {
        const r = redeem(n.ledger, "r-drink", rewardsCatalog[0].cost);
        if (r.awarded) n = { ...n, ledger: r.ledger };
      }
      if (n.signedIn) {
        n = withAward(n, `order:${number}`, order.pointsEarned, `Café order ${number}`);
        if (!n.ledger.some((e) => e.key === `cafe:${order.location}`)) {
          n = withAward(n, `cafe:${order.location}`, clubConfig.firstVisitToCafeBonus, `First visit bonus`);
        }
        n = withStamp(n, `stamp-cafe-${order.location}`);
        n = { ...n, notifications: [{ id: uid("n"), title: `Order ${number} received`, body: "We'll let you know when it's ready.", href: `/order/track/${order.id}`, at: now(), read: false }, ...n.notifications] };
      }
      return n;
    });
    return order;
  },
  markPickedUp(orderId: string) {
    set((s) => ({ ...s, completedOrders: [...new Set([...s.completedOrders, orderId])] }));
  },

  // shop
  addProduct(productSlug: string, variant: string, quantity = 1, subscription?: ShopCartLine["subscription"]) {
    const p = productBySlug(productSlug);
    if (!p) return;
    const unitPrice = p.sizes?.find((x) => variant.startsWith(x.label))?.price ?? p.price;
    set((s) => {
      const existing = s.shopCart.find((l) => l.productSlug === productSlug && l.variant === variant && Boolean(l.subscription) === Boolean(subscription));
      const shopCart = existing
        ? s.shopCart.map((l) => (l === existing ? { ...l, quantity: l.quantity + quantity } : l))
        : [...s.shopCart, { lineId: uid("s"), productSlug, variant, quantity, unitPrice, subscription }];
      return { ...s, shopCart };
    });
    toast({ title: `${p.title} added to bag`, body: subscription ? `Subscribe · every ${subscription.frequencyWeeks} weeks` : variant, href: "/bag", action: "View bag" });
  },
  updateProductQty(lineId: string, quantity: number) {
    set((s) => ({ ...s, shopCart: quantity <= 0 ? s.shopCart.filter((l) => l.lineId !== lineId) : s.shopCart.map((l) => (l.lineId === lineId ? { ...l, quantity } : l)) }));
  },
  placeShopOrder(promo?: string): ShopOrder | null {
    const s0 = getState();
    if (!s0.shopCart.length) return null;
    const t = shopTotals(s0.shopCart, promo);
    const order: ShopOrder = { id: uid("so"), number: `SUP-${2210 + s0.shopOrders.length}`, lines: s0.shopCart, subtotal: t.subtotal, shipping: t.shipping, tax: t.tax, total: t.total, placedAt: now(), mode: "sandbox" };
    set((s) => {
      let n: DemoState = { ...s, shopOrders: [order, ...s.shopOrders], shopCart: [] };
      const subs = s0.shopCart.filter((l) => l.subscription);
      for (const l of subs) {
        const sub: Subscription = { id: uid("sub"), productSlug: l.productSlug, bagSize: l.variant.split(" · ")[0], grind: l.variant.split(" · ")[1] ?? "Whole Bean", quantity: l.quantity, frequencyWeeks: l.subscription!.frequencyWeeks, nextShipment: new Date(Date.now() + l.subscription!.frequencyWeeks * 7 * 86400_000).toISOString().slice(0, 10), status: "active", pricePerShipment: Math.round(l.unitPrice * (1 - l.subscription!.discount) * l.quantity * 100) / 100 };
        n = { ...n, subscriptions: [...n.subscriptions, sub] };
        if (n.signedIn) n = withAward(n, `subscription:${sub.id}`, clubConfig.subscriptionBonus, "Started a subscription");
      }
      if (n.signedIn) n = withAward(n, `shop:${order.number}`, Math.round(t.subtotal * clubConfig.pointsPerDollarShop), `Shop order ${order.number}`);
      return n;
    });
    return order;
  },
  updateSubscription(id: string, patch: Partial<Subscription>) {
    set((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  },
  skipShipment(id: string) {
    set((s) => ({
      ...s,
      subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, nextShipment: new Date(new Date(x.nextShipment).getTime() + x.frequencyWeeks * 7 * 86400_000).toISOString().slice(0, 10) } : x)),
    }));
    toast({ title: "Shipment skipped", body: "We moved your next delivery back one cycle." });
  },
  cancelSubscription(id: string) {
    set((s) => ({ ...s, subscriptions: s.subscriptions.filter((x) => x.id !== id) }));
    toast({ title: "Subscription cancelled", body: "No more shipments will go out. You can start a new one anytime." });
  },

  // content
  toggleSave(key: string, label?: string) {
    requireMember("Save films, stories and products to come back to later.", () => {
      const has = getState().saved.includes(key);
      set((s) => ({ ...s, saved: has ? s.saved.filter((k) => k !== key) : [key, ...s.saved] }));
      toast({ title: has ? "Removed from saved" : "Saved", body: label, href: has ? undefined : "/saved" });
    });
  },
  toggleFollow(key: string, label?: string) {
    requireMember("Follow athletes and members to see more of what they do.", () => {
      const has = getState().follows.includes(key);
      set((s) => ({ ...s, follows: has ? s.follows.filter((k) => k !== key) : [...s.follows, key] }));
      if (!has) toast({ title: `Following ${label ?? ""}`.trim() });
    });
  },
  recordWatch(slug: string, position: number, duration: number) {
    set((s) => ({ ...s, watch: { ...s.watch, [slug]: { position, duration, updatedAt: now(), completed: duration > 0 && position / duration > 0.95 } } }));
  },
  clearHistory() {
    set((s) => ({ ...s, watch: {} }));
  },

  // community
  toggleStoked(postId: string) {
    requireMember("Get stoked on sessions from the community.", () => {
      set((s) => ({ ...s, stoked: s.stoked.includes(postId) ? s.stoked.filter((x) => x !== postId) : [...s.stoked, postId] }));
    });
  },
  addComment(postId: string, body: string, parentId?: string) {
    const text = body.trim().slice(0, 500);
    if (!text) return;
    requireMember("Join the conversation.", () => {
      const s0 = getState();
      const c: Comment = { id: uid("c"), author: s0.profile.handle, authorName: s0.profile.name, body: text, createdAt: now() };
      // Top-level comments are keyed by post id; replies by `reply:<parentId>` so they can attach
      // to seeded and local comments alike.
      const key = parentId ? `reply:${parentId}` : postId;
      set((s) => ({ ...s, comments: { ...s.comments, [key]: [...(s.comments[key] ?? []), c] } }));
    });
  },
  report(postId: string, reason: string) {
    set((s) => ({ ...s, reports: [{ id: uid("r"), postId, reason, at: now(), status: "open" }, ...s.reports] }));
    toast({ title: "Thanks for letting us know", body: "A moderator will review this post." });
  },
  block(handle: string) {
    set((s) => ({ ...s, blocked: [...new Set([...s.blocked, handle])] }));
    toast({ title: `Blocked @${handle}`, body: "You won't see their posts or comments." });
  },
  unblock(handle: string) {
    set((s) => ({ ...s, blocked: s.blocked.filter((h) => h !== handle) }));
  },
  submitPost(input: {
    kind: CommunityPost["kind"];
    caption: string;
    story?: string;
    sport: SportSlug;
    region: string;
    tagged: string[];
    credit?: string;
    challenge?: string;
    visibility: Visibility;
    localImage?: string;
    cover: PhotoId;
    video?: string;
  }): CommunityPost {
    const s0 = getState();
    const post: CommunityPost = {
      id: uid("my"),
      author: s0.profile.handle,
      authorName: s0.profile.name,
      kind: input.kind,
      media: [input.cover],
      video: input.video,
      caption: input.caption.trim().slice(0, 300),
      story: input.story?.trim().slice(0, 2000) || undefined,
      sport: input.sport,
      region: sanitizeRegion(input.region) || "Undisclosed",
      challenge: input.challenge,
      credit: input.credit?.trim() || undefined,
      tagged: input.tagged,
      createdAt: now(),
      status: "pending",
      visibility: input.visibility,
      stoked: 0,
      comments: [],
      minorAccount: s0.profile.isMinor,
      localImage: input.localImage,
    };
    set((s) => {
      let n: DemoState = { ...s, myPosts: [post, ...s.myPosts] };
      if (input.challenge) n = { ...n, challengeEntries: [...n.challengeEntries, { challenge: input.challenge, postId: post.id, at: now() }] };
      n = { ...n, notifications: [{ id: uid("n"), title: "Submission received", body: "Your post is in review. Most are reviewed within a day.", href: `/lineup/post/${post.id}`, at: now(), read: false }, ...n.notifications] };
      return n;
    });
    return post;
  },
  /** Author edits after "changes requested": the post returns to the review queue. */
  resubmitPost(id: string, patch: { caption?: string; region?: string; story?: string }) {
    set((s) => {
      const { [id]: _dropped, ...moderation } = s.moderation;
      void _dropped;
      return {
        ...s,
        moderation,
        myPosts: s.myPosts.map((p) =>
          p.id === id
            ? { ...p, caption: patch.caption?.trim().slice(0, 300) ?? p.caption, story: patch.story?.trim().slice(0, 2000) ?? p.story, region: patch.region !== undefined ? sanitizeRegion(patch.region) || "Undisclosed" : p.region, status: "pending" as const }
            : p,
        ),
      };
    });
    toast({ title: "Resubmitted for review", body: "Thanks for the edits." });
  },
  deleteMyPost(id: string) {
    set((s) => ({ ...s, myPosts: s.myPosts.filter((p) => p.id !== id) }));
  },

  /** Apply a moderation decision that the server already authorized (see /api/admin/moderation). */
  applyModeration(postId: string, rec: ModerationRecord, audit: AuditEntry) {
    set((s) => {
      let n: DemoState = { ...s, moderation: { ...s.moderation, [postId]: rec }, audit: [audit, ...s.audit] };
      const mine = s.myPosts.find((p) => p.id === postId);
      if (mine && rec.status === "approved") {
        n = withAward(n, `post:${postId}`, clubConfig.approvedPostPoints, "Your post was approved");
        const entry = s.challengeEntries.find((e) => e.postId === postId);
        const ch = entry && challengeBySlug(entry.challenge);
        if (ch) {
          n = withAward(n, `challenge:${ch.slug}`, ch.rewardPoints, `Challenge: ${ch.title}`);
          const st = stampDefs.find((x) => x.ref === ch.slug);
          if (st) n = withStamp(n, st.id);
        }
      }
      if (mine) {
        const title =
          rec.status === "approved" ? (rec.recognition ? `You made ${rec.recognition}!` : "Your post is live") : rec.status === "changes_requested" ? "Changes requested" : rec.status === "rejected" ? "Post not approved" : "Post updated";
        n = { ...n, notifications: [{ id: uid("n"), title, body: rec.note ?? mine.caption, href: `/lineup/post/${postId}`, at: now(), read: false }, ...n.notifications] };
      }
      return n;
    });
  },
  /** Apply an admin operation the server already authorized (see /api/admin/ops). */
  applyOp(op: string, target: string, value: unknown, audit: AuditEntry) {
    const flip = (list: string[], on: boolean) => (on ? Array.from(new Set([...list, target])) : list.filter((x) => x !== target));
    set((s) => {
      const o = s.ops;
      let ops: Ops = o;
      let reports = s.reports;
      if (op === "events.rsvp") ops = { ...o, rsvpClosed: flip(o.rsvpClosed, Boolean(value)) };
      else if (op === "cafes.ordering") ops = { ...o, orderingPaused: flip(o.orderingPaused, Boolean(value)) };
      else if (op === "cafes.notice") ops = { ...o, cafeNotices: { ...o.cafeNotices, [target]: String(value ?? "") } };
      else if (op === "rewards.availability") ops = { ...o, rewardsPaused: flip(o.rewardsPaused, !value) };
      else if (op === "campaigns.live") ops = { ...o, campaignsLive: flip(o.campaignsLive, Boolean(value)) };
      else if (op === "accounts.suspend") ops = { ...o, suspended: flip(o.suspended, Boolean(value)) };
      else if (op === "roles.assign") ops = { ...o, roleGrants: { ...o.roleGrants, [target]: value as Role } };
      else if (op === "reports.resolve") reports = s.reports.map((r) => (r.id === target ? { ...r, status: "resolved" } : r));
      return { ...s, ops, reports, audit: [audit, ...s.audit] };
    });
  },

  // events
  register(eventSlug: string) {
    requireMember("RSVP to events and collect stamps for showing up.", () => {
      const ev = eventBySlug(eventSlug);
      if (!ev) return;
      const s0 = getState();
      if (s0.registrations.some((r) => r.eventSlug === eventSlug)) return;
      if (s0.ops.rsvpClosed.includes(eventSlug)) {
        toast({ title: "RSVPs are closed", body: ev.title, tone: "warn" });
        return;
      }
      const full = ev.registered >= ev.capacity;
      set((s) => ({
        ...s,
        registrations: [...s.registrations, { eventSlug, at: now(), status: full ? "waitlist" : "registered" }],
        notifications: [{ id: uid("n"), title: full ? `Waitlisted: ${ev.title}` : `You're going: ${ev.title}`, body: full ? "We'll notify you if a spot opens." : "Added to your profile. We'll remind you the day before.", href: `/events/${ev.slug}`, at: now(), read: false }, ...s.notifications],
      }));
      toast({ title: full ? "You're on the waitlist" : "You're in", body: ev.title, href: "/profile?tab=events", action: "View" });
    });
  },
  cancelRegistration(eventSlug: string) {
    set((s) => ({ ...s, registrations: s.registrations.filter((r) => r.eventSlug !== eventSlug) }));
  },
  /** Demo stand-in for staff scanning a member card at the event. Points are idempotent per event. */
  checkIn(eventSlug: string) {
    const ev = eventBySlug(eventSlug);
    if (!ev) return;
    set((s) => {
      let n: DemoState = { ...s, registrations: s.registrations.map((r) => (r.eventSlug === eventSlug ? { ...r, checkedIn: true } : r)) };
      n = withAward(n, `event:${eventSlug}`, ev.points, `Attended: ${ev.title}`);
      n = withStamp(n, ev.stampId);
      return n;
    });
  },

  // club
  redeemReward(rewardId: string) {
    const r = rewardsCatalog.find((x) => x.id === rewardId);
    if (!r) return false;
    const s0 = getState();
    if (s0.ops.rewardsPaused.includes(r.id)) {
      toast({ title: "This reward is paused", body: "Check back soon.", tone: "warn" });
      return false;
    }
    if (s0.profile.isMinor && ADULT_ONLY_REWARDS.includes(r.id)) {
      toast({ title: "Not available for under-18 members", body: "In-person meetups are for members 18 and over.", tone: "warn" });
      return false;
    }
    if (balanceOf(s0.ledger) < r.cost) {
      toast({ title: "Not enough points yet", body: `${r.cost - balanceOf(s0.ledger)} more to go.`, tone: "warn" });
      return false;
    }
    const res = redeem(s0.ledger, r.id, r.cost);
    const code = `DEMO-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    set((s) => ({ ...s, ledger: res.ledger, redemptions: [{ rewardId, at: now(), code }, ...s.redemptions] }));
    toast({ title: "Reward unlocked", body: `${r.title} · code ${code} (demo)`, tone: "success" });
    return true;
  },
  markNotificationsRead() {
    set((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
  },
};

export const athleteFollowKey = (slug: string) => `athlete:${slug}`;
export const knownAthlete = (slug: string) => athletes.some((a) => a.slug === slug);
