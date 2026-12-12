import type { Permission } from "./roles";
import type { RecognitionLabel } from "./types";

export const RECOGNITIONS: RecognitionLabel[] = [
  "Clip of the Week",
  "Local Legend",
  "First Wave",
  "Session of the Month",
  "Staff Pick",
  "Rising Talent",
  "Featured Photographer",
  "Community Film of the Month",
];

export const MODERATION_ACTIONS = {
  approve: { permission: "community.moderate", status: "approved", label: "Approved" },
  request_changes: { permission: "community.moderate", status: "changes_requested", label: "Requested changes" },
  reject: { permission: "community.moderate", status: "rejected", label: "Rejected" },
  remove: { permission: "community.moderate", status: "removed", label: "Removed" },
  restore: { permission: "community.moderate", status: "approved", label: "Restored" },
  recognize: { permission: "community.feature", status: "approved", label: "Recognized" },
  staff_pick: { permission: "community.feature", status: "approved", label: "Staff pick" },
} as const satisfies Record<string, { permission: Permission; status: string; label: string }>;
export type ModerationAction = keyof typeof MODERATION_ACTIONS;

/** Actions whose result a member sees must carry a reason they can act on. */
export const NEEDS_NOTE: ModerationAction[] = ["request_changes", "reject", "remove"];

export const OPS = {
  "events.rsvp": { permission: "events.manage", label: "RSVPs" },
  "cafes.ordering": { permission: "cafes.edit", label: "Mobile ordering" },
  "cafes.notice": { permission: "cafes.edit", label: "Café notice" },
  "rewards.availability": { permission: "rewards.configure", label: "Reward availability" },
  "campaigns.live": { permission: "campaigns.manage", label: "Campaign" },
  "reports.resolve": { permission: "community.moderate", label: "Report" },
  "accounts.suspend": { permission: "accounts.suspend", label: "Account" },
  "roles.assign": { permission: "roles.assign", label: "Role" },
} as const satisfies Record<string, { permission: Permission; label: string }>;
export type OpName = keyof typeof OPS;

export type Campaign = { id: string; title: string; body: string; href: string; audience: string; channel: "home banner" | "push" | "email" };

/** Demonstration campaigns: drafts until a staff member with campaigns.manage turns them on. */
export const campaigns: Campaign[] = [
  { id: "c-winter-drop", title: "Winter Drop: Dawn Patrol Hoodie", body: "Heavyweight fleece for cold paddle-outs. Club members get 24h early access.", href: "/shop", audience: "All members", channel: "home banner" },
  { id: "c-film-night", title: "Film night is almost full", body: "Cold Water Notes premieres Dec 17 in Huntington Beach.", href: "/events/film-night-cold-water", audience: "Members near Huntington Beach", channel: "push" },
  { id: "c-dawn-challenge", title: "Dawn Patrol Challenge is open", body: "Post a pre-sunrise session this month.", href: "/lineup/challenges/dawn-patrol-challenge", audience: "Members who follow surf", channel: "email" },
];
