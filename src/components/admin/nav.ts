import { BarChart3, CalendarDays, ClipboardList, Coffee, Flag, Gift, KeyRound, Megaphone, ShieldCheck, Clapperboard } from "lucide-react";
import type { Permission } from "@/lib/roles";

export const adminNav: { href: string; label: string; permission: Permission; icon: typeof BarChart3 }[] = [
  { href: "/admin", label: "Overview", permission: "admin.access", icon: BarChart3 },
  { href: "/admin/moderation", label: "Moderation", permission: "community.moderate", icon: ShieldCheck },
  { href: "/admin/reports", label: "Reports", permission: "community.moderate", icon: Flag },
  { href: "/admin/content", label: "Content", permission: "content.edit", icon: Clapperboard },
  { href: "/admin/events", label: "Events", permission: "events.manage", icon: CalendarDays },
  { href: "/admin/cafes", label: "Cafés", permission: "cafes.edit", icon: Coffee },
  { href: "/admin/rewards", label: "Rewards", permission: "rewards.configure", icon: Gift },
  { href: "/admin/campaigns", label: "Campaigns", permission: "campaigns.manage", icon: Megaphone },
  { href: "/admin/roles", label: "Roles", permission: "roles.assign", icon: KeyRound },
  { href: "/admin/audit", label: "Audit log", permission: "audit.read", icon: ClipboardList },
];
