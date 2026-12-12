import type { NextRequest } from "next/server";
import { z } from "zod";
import { MODERATION_ACTIONS, NEEDS_NOTE, RECOGNITIONS, type ModerationAction } from "@/lib/admin-ops";
import { roleLabels } from "@/lib/roles";
import { auditId, json, requireStaff, sameOrigin } from "@/lib/server/staff";

const Body = z.object({
  postId: z.string().regex(/^[a-z0-9_-]{2,64}$/i, "Unknown post."),
  action: z.enum(Object.keys(MODERATION_ACTIONS) as [ModerationAction, ...ModerationAction[]]),
  currentStatus: z.enum(["draft", "pending", "changes_requested", "approved", "rejected", "removed"]),
  note: z.string().trim().max(280).optional(),
  recognition: z.enum(RECOGNITIONS as [string, ...string[]]).optional(),
});

/**
 * POST /api/admin/moderation
 * Authorizes a moderation decision and returns the record + audit entry. In demo mode the browser
 * applies it to the on-device store; in production this handler writes post_moderation and
 * audit_log in one transaction (RLS re-checks the role).
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { error: "Cross-site request blocked." });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, { error: parsed.error.issues[0]?.message ?? "Invalid request." });
  const { postId, action, currentStatus, note, recognition } = parsed.data;
  const def = MODERATION_ACTIONS[action];

  const gate = await requireStaff(req, def.permission);
  if ("error" in gate) return gate.error;
  const { session } = gate;

  if (NEEDS_NOTE.includes(action) && !note) return json(422, { error: "Add a short note so the member knows why." });
  if ((action === "recognize" || action === "staff_pick") && currentStatus !== "approved") return json(422, { error: "Only approved posts can be recognized." });
  if (action === "recognize" && !recognition) return json(422, { error: "Choose a recognition." });
  if (action === "restore" && currentStatus !== "removed") return json(422, { error: "Only removed posts can be restored." });
  if (action === "approve" && currentStatus === "approved") return json(409, { error: "Already approved." });

  const at = new Date().toISOString();
  const record = {
    status: def.status,
    note: note || undefined,
    recognition: action === "recognize" ? recognition : undefined,
    staffPick: action === "staff_pick" ? true : undefined,
    by: session.name,
    at,
  };
  const audit = {
    id: auditId(),
    at,
    actor: session.name,
    role: roleLabels[session.role],
    action: `post.${action}`,
    target: postId,
    note: [recognition, note].filter(Boolean).join(" · ") || undefined,
  };
  return json(200, { record, audit });
}
