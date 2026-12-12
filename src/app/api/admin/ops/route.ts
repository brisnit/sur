import type { NextRequest } from "next/server";
import { z } from "zod";
import { campaigns, OPS, type OpName } from "@/lib/admin-ops";
import { rewardsCatalog } from "@/content/club";
import { events } from "@/content/events";
import { locations } from "@/content/places";
import { isRole, roleLabels } from "@/lib/roles";
import { auditId, json, requireStaff, sameOrigin } from "@/lib/server/staff";

const handle = z.string().regex(/^[a-z0-9._-]{2,30}$/i, "Unknown member.");
const Body = z.discriminatedUnion("op", [
  z.object({ op: z.literal("events.rsvp"), target: z.enum(events.map((e) => e.slug) as [string, ...string[]], { error: "Unknown target." }), value: z.boolean() }),
  z.object({ op: z.literal("cafes.ordering"), target: z.enum(locations.map((l) => l.slug) as [string, ...string[]], { error: "Unknown target." }), value: z.boolean() }),
  z.object({ op: z.literal("cafes.notice"), target: z.enum(locations.map((l) => l.slug) as [string, ...string[]], { error: "Unknown target." }), value: z.string().trim().max(120) }),
  z.object({ op: z.literal("rewards.availability"), target: z.enum(rewardsCatalog.map((r) => r.id) as [string, ...string[]], { error: "Unknown target." }), value: z.boolean() }),
  z.object({ op: z.literal("campaigns.live"), target: z.enum(campaigns.map((c) => c.id) as [string, ...string[]], { error: "Unknown target." }), value: z.boolean() }),
  z.object({ op: z.literal("reports.resolve"), target: z.string().regex(/^[a-z0-9_-]{2,64}$/i), value: z.string().trim().max(200).optional() }),
  z.object({ op: z.literal("accounts.suspend"), target: handle, value: z.boolean() }),
  z.object({ op: z.literal("roles.assign"), target: handle, value: z.string().refine(isRole, "Unknown role.") }),
]);

/**
 * POST /api/admin/ops — every non-moderation admin write goes through here so the permission check,
 * validation and audit entry are server-side. Returns the audit entry for the demo store to apply.
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { error: "Cross-site request blocked." });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, { error: parsed.error.issues[0]?.message ?? "Invalid request." });
  const body = parsed.data;
  const def = OPS[body.op as OpName];
  const gate = await requireStaff(req, def.permission);
  if ("error" in gate) return gate.error;
  const { session } = gate;

  if (body.op === "roles.assign" && body.value === "super_admin") return json(403, { error: "Super Admin can only be granted directly in the database." });

  const note =
    typeof body.value === "boolean"
      ? body.op === "events.rsvp"
        ? body.value ? "RSVPs closed" : "RSVPs reopened"
        : body.op === "cafes.ordering"
          ? body.value ? "Ordering paused" : "Ordering resumed"
          : body.op === "accounts.suspend"
            ? body.value ? "Suspended" : "Reinstated"
            : body.value ? "Turned on" : "Turned off"
      : body.op === "roles.assign" && body.value && isRole(body.value)
        ? `Role → ${roleLabels[body.value]}`
        : body.value || undefined;

  const audit = { id: auditId(), at: new Date().toISOString(), actor: session.name, role: roleLabels[session.role], action: body.op, target: body.target, note };
  return json(200, { op: body.op, target: body.target, value: body.value ?? null, audit });
}
