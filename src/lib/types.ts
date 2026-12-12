/**
 * Sur domain model.
 *
 * These types mirror the relational schema in supabase/migrations and are the
 * contract shared by the web client, route handlers and (later) native apps.
 * Commerce entities carry external provider ids (Shopify, Square) instead of
 * duplicating data those systems own.
 */
import type { PhotoId } from "@/content/media";

export type SportSlug =
  | "surf"
  | "skate"
  | "bmx"
  | "moto"
  | "snow"
  | "mtb"
  | "travel"
  | "coffee"
  | "photography"
  | "outdoor";

export type Sport = {
  slug: SportSlug;
  name: string;
  verb: string;
  tagline: string;
  image: PhotoId;
};

export type Role =
  | "super_admin"
  | "administrator"
  | "editor"
  | "community_moderator"
  | "cafe_manager"
  | "athlete"
  | "member";

export type DrinkSelection = {
  menuItemId: string;
  size?: string;
  temperature?: "hot" | "iced";
  milk?: string;
  shots?: number;
  sweetness?: string;
  syrups?: string[];
  ice?: string;
  notes?: string;
  quantity: number;
};

export type Athlete = {
  slug: string;
  name: string;
  /** Always true in demo content. Real athletes require a verified partnership record. */
  fictional: true;
  sport: SportSlug;
  discipline: string;
  hometown: string;
  homeLocation: string; // location slug — favorite Sur
  tier: "pro" | "emerging" | "local-legend" | "creator";
  portrait: PhotoId;
  hero: PhotoId;
  portraitPosition?: string;
  bio: string[];
  pullQuote: string;
  highlights: { year: string; title: string }[];
  ritual: {
    moment: string; // "Before the water"
    description: string; // "Double shot. Oat milk. Over ice."
    order: DrinkSelection;
  };
  recommendedProducts: string[]; // product slugs
  questions: { q: string; a: string }[];
  social: { label: string; handle: string }[];
  stats: { label: string; value: string }[];
};

export type SeriesSlug =
  | "dawn-patrol"
  | "before-the-break"
  | "after-hours"
  | "from-the-source"
  | "local-knowledge"
  | "one-more"
  | "the-sur-sessions";

export type Series = {
  slug: SeriesSlug;
  title: string;
  logline: string;
  description: string;
  accent: string; // css color
  ink: string;
  treatment: "sunrise" | "serif" | "neon" | "earth" | "mono" | "numeral" | "classic";
  image: PhotoId;
};

export type VideoSource = {
  /**
   * local: licensed demo file. stills: a cinematic photo sequence (used where no licensed
   * footage exists). mux / cloudflare: adaptive HLS via provider playback id.
   */
  provider: "local" | "stills" | "mux" | "cloudflare";
  webm?: string;
  mp4?: string;
  frames?: PhotoId[];
  playbackId?: string;
  durationSeconds: number;
  orientation: "landscape" | "portrait";
  captions?: string; // vtt path
};

export type Chapter = { at: number; title: string };

export type Video = {
  slug: string;
  kind: "film" | "short";
  title: string;
  dek: string;
  description: string;
  series?: SeriesSlug;
  episode?: number;
  categories: string[];
  sport: SportSlug;
  athletes: string[];
  location?: string;
  poster: PhotoId;
  posterPosition?: string;
  runtimeLabel: string;
  source: VideoSource;
  chapters: Chapter[];
  publishedAt: string;
  products: string[];
  events: string[];
  credits: { role: string; name: string }[];
  communityPostId?: string;
};

export type Story = {
  slug: string;
  title: string;
  dek: string;
  category: string;
  sport: SportSlug;
  author: string;
  readMinutes: number;
  publishedAt: string;
  image: PhotoId;
  imagePosition?: string;
  body: { type: "p" | "h" | "quote" | "image"; text?: string; image?: PhotoId; caption?: string }[];
  athletes: string[];
  products: string[];
  location?: string;
  video?: string;
};

export type CafeLocation = {
  slug: string;
  name: string;
  shortName: string;
  kind: "cafe" | "partner";
  address: string;
  city: string;
  region: string;
  hours: string;
  /** Opening/closing in 24h local time for open-now logic. */
  open: [number, number];
  lat: number;
  lng: number;
  image: PhotoId;
  note?: string;
  orderUrl: string;
  pageUrl: string;
  verifiedAt: string;
  amenities: string[];
  pickupMinutes: number;
  delivery: boolean;
  surfRegion: string; // conditions region slug
};

export type PostStatus = "draft" | "pending" | "changes_requested" | "approved" | "rejected" | "removed";
export type Visibility = "public" | "followers" | "private";

export type CommunityPost = {
  id: string;
  author: string; // member handle
  authorName: string;
  kind: "photo" | "video" | "collection" | "story";
  media: PhotoId[];
  video?: string;
  caption: string;
  story?: string;
  sport: SportSlug;
  region: string; // general region only — never coordinates
  challenge?: string;
  credit?: string;
  tagged: string[];
  createdAt: string;
  status: PostStatus;
  visibility: Visibility;
  stoked: number;
  comments: Comment[];
  recognition?: RecognitionLabel;
  staffPick?: boolean;
  /** Set when the author is under 18; limits discoverability by default. */
  minorAccount?: boolean;
  localImage?: string; // data URL for demo uploads
};

export type RecognitionLabel =
  | "Clip of the Week"
  | "Local Legend"
  | "First Wave"
  | "Session of the Month"
  | "Staff Pick"
  | "Rising Talent"
  | "Featured Photographer"
  | "Community Film of the Month";

export type Comment = {
  id: string;
  author: string;
  authorName: string;
  body: string;
  createdAt: string;
  replies?: Comment[];
};

export type Member = {
  handle: string;
  name: string;
  hometown: string;
  bio: string;
  interests: SportSlug[];
  avatar: PhotoId;
};

export type Challenge = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  guidelines: string[];
  safety: string;
  image: PhotoId;
  sport: SportSlug;
  opensAt: string;
  deadline: string;
  status: "open" | "judging" | "closed";
  reward?: string;
  rewardPoints: number;
  results?: { place: string; postId: string }[];
  featuredPosts: string[];
};

export type EventKind =
  | "Surf Competition"
  | "Athlete Meetup"
  | "Film Premiere"
  | "Coffee Tasting"
  | "Beach Cleanup"
  | "Community Session"
  | "Run Club"
  | "Skate Jam"
  | "Product Launch"
  | "Live Music"
  | "Pop-Up"
  | "Coffee Education";

export type SurEvent = {
  slug: string;
  title: string;
  kind: EventKind;
  dek: string;
  description: string[];
  start: string; // ISO
  end: string;
  location: string; // cafe slug
  venue: string;
  address: string;
  capacity: number;
  registered: number;
  image: PhotoId;
  athletes: string[];
  films: string[];
  sport: SportSlug;
  stampId: string;
  points: number;
  price: string;
  ageNote?: string;
  recap?: { summary: string; images: PhotoId[] };
};

export type ProductCategory =
  | "Coffee"
  | "Single Origin"
  | "Blends"
  | "Instant Coffee"
  | "Coffee Bundles"
  | "Subscriptions"
  | "Apparel"
  | "Hats"
  | "Drinkware"
  | "Brewing Equipment"
  | "Accessories"
  | "Collaborations"
  | "Limited Drops"
  | "Gift Cards";

export type Product = {
  slug: string;
  title: string;
  /** "verified" = listed on surcoffee.com at research time. "concept" = proposed demo merchandise. */
  provenance: "verified" | "concept";
  shopifyHandle?: string;
  categories: ProductCategory[];
  price: number;
  compareAt?: number;
  tagline: string;
  description: string;
  notes?: string[];
  roast?: "Light" | "Medium" | "Medium Dark" | "Dark";
  origin?: string;
  process?: string;
  caffeine?: "Full" | "Half" | "Decaf";
  strength?: number; // 1-5
  sizes?: { label: string; price: number }[];
  grinds?: string[];
  apparelSizes?: string[];
  inventory: Record<string, number>; // variant label -> stock
  subscribable: boolean;
  badge?: string;
  art: { bag: string; label: string; ink: string; motif: "sun" | "wave" | "mountain" | "palm" | "moon" | "star" | "leaf" | "bird" };
  kind: "bag" | "box" | "apparel" | "hat" | "mug" | "gear" | "card" | "bundle";
  films: string[];
  related: string[];
  reviews: { name: string; rating: number; body: string }[];
  finder?: { methods: string[]; flavors: string[]; milk: boolean };
};

export type ModifierGroup = {
  id: string;
  label: string;
  type: "single" | "multi" | "stepper";
  options: { id: string; label: string; price: number }[];
  default?: string | string[] | number;
  min?: number;
  max?: number;
};

export type MenuItem = {
  id: string;
  squareItemId?: string;
  name: string;
  category: string;
  description: string;
  price: number;
  temps: ("hot" | "iced")[];
  modifiers: string[]; // modifier group ids
  image?: PhotoId;
  tags?: string[];
  popular?: boolean;
  seasonal?: boolean;
};

export type OrderStatus = "received" | "preparing" | "ready" | "completed" | "out_for_delivery" | "delivered" | "cancelled";

export type CafeCartLine = { lineId: string; selection: DrinkSelection; unitPrice: number; label: string; detail: string };
export type ShopCartLine = { lineId: string; productSlug: string; variant: string; quantity: number; unitPrice: number; subscription?: { frequencyWeeks: number; discount: number } };

export type CafeOrder = {
  id: string;
  number: string;
  location: string;
  fulfillment: "pickup" | "scheduled" | "delivery";
  scheduledFor?: string;
  /** Name called out at the bar (member first name or guest-entered). */
  customerName?: string;
  deliveryAddress?: string;
  lines: CafeCartLine[];
  subtotal: number;
  tax: number;
  tip: number;
  discount: number;
  total: number;
  placedAt: string;
  status: OrderStatus;
  /** Always "sandbox" until merchant credentials exist. */
  mode: "sandbox";
  pointsEarned: number;
};

export type ShopOrder = {
  id: string;
  number: string;
  lines: ShopCartLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  placedAt: string;
  mode: "sandbox";
};

export type Subscription = {
  id: string;
  productSlug: string;
  bagSize: string;
  grind: string;
  quantity: number;
  frequencyWeeks: number;
  nextShipment: string;
  status: "active" | "paused";
  pricePerShipment: number;
};

export type StampDef = {
  id: string;
  title: string;
  kind: "cafe" | "event" | "adventure" | "challenge";
  shape: "circle" | "hex" | "square" | "ticket";
  color: string;
  glyph: "sun" | "wave" | "pier" | "palm" | "bean" | "board" | "mountain" | "star";
  ref?: string;
};
