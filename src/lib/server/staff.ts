import type { NextRequest } from "next/server";
import { can, type Permission } from "@/lib/roles";
import { ADMIN_COOKIE, verifySession, type StaffSession } from "./session";

export const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Server-side permission gate for every /api/admin route. The client UI hides controls a role can't
 * use, but this check is the one that counts. In production the same rule is enforced a third time by
 * RLS (see supabase/migrations/0002_policies.sql).
 */
export async function requireStaff(req: NextRequest, permission: Permission): Promise<{ session: StaffSession } | { error: Response }> {
  const session = await verifySession(req.cookies.get(ADMIN_COOKIE)?.value);
  if (!session) return { error: json(401, { error: "Not signed in to the staff portal." }) };
  if (!can(session.role, permission)) return { error: json(403, { error: `Your role can't do this (${permission}).` }) };
  return { session };
}

/** Rejects cross-site form posts: the Origin must match the host serving the request. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers omit Origin; the SameSite cookie still applies
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export const auditId = () => `a_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
