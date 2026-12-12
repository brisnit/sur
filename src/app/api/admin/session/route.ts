import type { NextRequest } from "next/server";
import { z } from "zod";
import { isRole, roleLabels } from "@/lib/roles";
import { ADMIN_COOKIE, demoPasscode, isDemoMode, signSession, verifySession, sessionCookieOptions } from "@/lib/server/session";
import { json, sameOrigin } from "@/lib/server/staff";
import type { Role } from "@/lib/types";

const STAFF: Role[] = ["super_admin", "administrator", "editor", "community_moderator", "cafe_manager"];

const Body = z.object({
  passcode: z.string().min(1).max(100),
  role: z.string().refine((r) => isRole(r) && STAFF.includes(r as Role), "Choose a staff role."),
  name: z.string().trim().min(1).max(40),
});

/** Constant-time comparison so the passcode can't be guessed byte-by-byte from response timing. */
function safeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function GET(req: NextRequest) {
  const s = await verifySession(req.cookies.get(ADMIN_COOKIE)?.value);
  return json(200, s ? { signedIn: true, role: s.role, roleLabel: roleLabels[s.role], name: s.name, exp: s.exp } : { signedIn: false });
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { error: "Cross-site request blocked." });
  if (!isDemoMode()) {
    // Production staff sign-in goes through Supabase Auth + public.user_roles; the passcode path is off.
    return json(501, { error: "Staff sign-in uses Supabase Auth in production. Configure it per docs/admin-guide.md." });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, { error: parsed.error.issues[0]?.message ?? "Invalid request." });
  const { passcode, role, name } = parsed.data;
  if (!safeEqual(passcode, demoPasscode())) return json(401, { error: "That passcode isn't right." });
  const token = await signSession(role as Role, name);
  if (!token) return json(500, { error: "ADMIN_SESSION_SECRET is not configured." });
  const res = json(200, { signedIn: true, role, roleLabel: roleLabels[role as Role], name });
  res.headers.append("Set-Cookie", serializeCookie(ADMIN_COOKIE, token, sessionCookieOptions));
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { error: "Cross-site request blocked." });
  const res = json(200, { signedIn: false });
  res.headers.append("Set-Cookie", serializeCookie(ADMIN_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 }));
  return res;
}

function serializeCookie(name: string, value: string, o: typeof sessionCookieOptions) {
  return [`${name}=${value}`, `Path=${o.path}`, `Max-Age=${o.maxAge}`, "HttpOnly", `SameSite=Lax`, o.secure ? "Secure" : ""].filter(Boolean).join("; ");
}
