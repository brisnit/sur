import type { Role } from "./types";

export type Permission =
  | "admin.access"
  | "content.edit"
  | "content.publish"
  | "community.moderate"
  | "community.feature"
  | "accounts.suspend"
  | "events.manage"
  | "cafes.edit"
  | "rewards.configure"
  | "campaigns.manage"
  | "audit.read"
  | "roles.assign";

/** Role → permission matrix. Mirrors public.role_permissions seeded in the migrations. */
export const rolePermissions: Record<Role, Permission[]> = {
  super_admin: [
    "admin.access",
    "content.edit",
    "content.publish",
    "community.moderate",
    "community.feature",
    "accounts.suspend",
    "events.manage",
    "cafes.edit",
    "rewards.configure",
    "campaigns.manage",
    "audit.read",
    "roles.assign",
  ],
  administrator: ["admin.access", "content.edit", "content.publish", "community.moderate", "community.feature", "accounts.suspend", "events.manage", "cafes.edit", "rewards.configure", "campaigns.manage", "audit.read"],
  editor: ["admin.access", "content.edit", "content.publish", "community.feature", "events.manage", "campaigns.manage"],
  community_moderator: ["admin.access", "community.moderate", "community.feature", "accounts.suspend", "audit.read"],
  cafe_manager: ["admin.access", "cafes.edit", "events.manage"],
  athlete: [],
  member: [],
};

export const roleLabels: Record<Role, string> = {
  super_admin: "Super Admin",
  administrator: "Administrator",
  editor: "Editor",
  community_moderator: "Community Moderator",
  cafe_manager: "Café Manager",
  athlete: "Athlete",
  member: "Member",
};

export const can = (role: Role | undefined | null, p: Permission) => Boolean(role && rolePermissions[role]?.includes(p));

export const isRole = (r: unknown): r is Role => typeof r === "string" && r in rolePermissions;
