"use client";

import { actions, toast, type AuditEntry, type ModerationRecord } from "@/lib/store";
import type { ModerationAction } from "@/lib/admin-ops";
import type { PostStatus } from "@/lib/types";

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    // Full reload on purpose: the staff layout re-checks the (now missing) session on the server.
    window.location.assign(new URL(`/admin/login?next=${encodeURIComponent(window.location.pathname)}`, window.location.origin));
    throw new Error("Session expired");
  }
  if (!res.ok) throw new Error((data as { error?: string }).error ?? "Something went wrong.");
  return data as T;
}

/** Ask the server to authorize a moderation decision, then apply it to the demo store. */
export async function moderate(input: { postId: string; action: ModerationAction; currentStatus: PostStatus; note?: string; recognition?: string }) {
  try {
    const { record, audit } = await post<{ record: ModerationRecord; audit: AuditEntry }>("/api/admin/moderation", input);
    actions.applyModeration(input.postId, record, audit);
    toast({ title: audit.action.replace("post.", "").replace("_", " "), body: input.postId, tone: "success" });
    return true;
  } catch (e) {
    toast({ title: "Not saved", body: (e as Error).message, tone: "warn" });
    return false;
  }
}

export async function runOp(op: string, target: string, value?: unknown) {
  try {
    const r = await post<{ op: string; target: string; value: unknown; audit: AuditEntry }>("/api/admin/ops", { op, target, value });
    actions.applyOp(r.op, r.target, r.value, r.audit);
    toast({ title: "Saved", body: r.audit.note ?? r.target, tone: "success" });
    return true;
  } catch (e) {
    toast({ title: "Not saved", body: (e as Error).message, tone: "warn" });
    return false;
  }
}
