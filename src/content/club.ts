import type { StampDef } from "@/lib/types";

/**
 * THE RITUAL CLUB — PROPOSED program configuration.
 * Every value here is a proposal for Sur to review. Nothing is an approved offer.
 * In production this lives in the `rewards` table and is edited in /admin/rewards.
 */
export const clubConfig = {
  status: "proposed" as const,
  pointsPerDollarCafe: 10,
  pointsPerDollarShop: 5,
  subscriptionBonus: 250,
  firstVisitToCafeBonus: 150,
  approvedPostPoints: 50,
  maxApprovedPostRewardsPerWeek: 3,
  eventAttendanceDefault: 100,
  tiers: [
    { name: "Grom", min: 0, perks: ["Birthday drink", "Member-only films"] },
    { name: "Local", min: 1500, perks: ["Early access to drops", "Free size upgrade Fridays"] },
    { name: "Legend", min: 5000, perks: ["Athlete meetups", "Screening invites", "Limited merch"] },
  ],
};

export const rewardsCatalog = [
  { id: "r-drink", title: "Any drink, on us", cost: 1200, kind: "cafe", note: "Redeem at any Sur café." },
  { id: "r-pastry", title: "Pastry pairing", cost: 600, kind: "cafe", note: "Any pastry with any drink." },
  { id: "r-merch10", title: "15% off merch", cost: 1500, kind: "shop", note: "One use. Shop orders only." },
  { id: "r-early", title: "Early access: next drop", cost: 2000, kind: "access", note: "24 hours before everyone else." },
  { id: "r-screening", title: "Member screening seat", cost: 2500, kind: "access", note: "Reserved seat at the next Film Night." },
  { id: "r-meetup", title: "Athlete meetup", cost: 5000, kind: "access", note: "Small-group coffee with a Sur Crew member (demo)." },
] as const;

export const stamps: StampDef[] = [
  { id: "stamp-cafe-san-clemente", title: "San Clemente", kind: "cafe", shape: "circle", color: "#C8553D", glyph: "pier", ref: "san-clemente" },
  { id: "stamp-cafe-bashams", title: "Bashams", kind: "cafe", shape: "hex", color: "#2E5E9E", glyph: "board", ref: "bashams" },
  { id: "stamp-cafe-laguna-beach", title: "Laguna Beach", kind: "cafe", shape: "circle", color: "#2B7A78", glyph: "wave", ref: "laguna-beach" },
  { id: "stamp-cafe-huntington-beach", title: "Huntington Beach", kind: "cafe", shape: "square", color: "#D9652B", glyph: "pier", ref: "huntington-beach" },
  { id: "stamp-cafe-ob-beans", title: "Ocean Beach", kind: "cafe", shape: "ticket", color: "#7E8E5A", glyph: "palm", ref: "ob-beans" },
  { id: "stamp-paddle-out", title: "Dawn Paddle Out", kind: "event", shape: "circle", color: "#E0612F", glyph: "sun", ref: "dawn-patrol-paddle-out" },
  { id: "stamp-film-night", title: "Film Night", kind: "event", shape: "ticket", color: "#17120E", glyph: "star", ref: "film-night-cold-water" },
  { id: "stamp-cupping", title: "Cupping 101", kind: "event", shape: "hex", color: "#7A4B2A", glyph: "bean", ref: "cupping-101" },
  { id: "stamp-cleanup", title: "Cleanup Crew", kind: "event", shape: "square", color: "#2B7A78", glyph: "wave", ref: "beach-cleanup-hb" },
  { id: "stamp-skate-jam", title: "OB Skate Jam", kind: "event", shape: "circle", color: "#B7412E", glyph: "board", ref: "ob-skate-jam" },
  { id: "stamp-bmx-clinic", title: "BMX Clinic", kind: "event", shape: "hex", color: "#2E5E9E", glyph: "mountain", ref: "girls-bmx-clinic" },
  { id: "stamp-watch-party", title: "Watch Party", kind: "event", shape: "ticket", color: "#E3B23C", glyph: "wave", ref: "pacific-coast-pro-watch-party" },
  { id: "stamp-winter-drop", title: "Winter Drop", kind: "event", shape: "square", color: "#C9A4C8", glyph: "star", ref: "winter-drop-launch" },
  { id: "stamp-thirty-days", title: "Thirty Days", kind: "challenge", shape: "circle", color: "#7E8E5A", glyph: "mountain", ref: "thirty-days-outside" },
  { id: "stamp-dawn-challenge", title: "Dawn Patrol", kind: "challenge", shape: "hex", color: "#D9652B", glyph: "sun", ref: "dawn-patrol-challenge" },
  { id: "stamp-first-wave", title: "First Wave", kind: "challenge", shape: "circle", color: "#2E5E9E", glyph: "wave", ref: "your-first-wave" },
];

export const stampById = (id: string) => stamps.find((s) => s.id === id);
