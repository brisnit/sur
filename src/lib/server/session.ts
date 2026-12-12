/**
 * Signed staff session for the demo admin portal.
 *
 * Production: Supabase Auth issues the session and the role comes from public.user_roles,
 * enforced again by RLS. Demo: a short-lived HMAC-signed cookie carrying { role, name, exp }.
 * Works in both the Node and proxy runtimes (Web Crypto only).
 */
import { isRole } from "@/lib/roles";
import type { Role } from "@/lib/types";

export const ADMIN_COOKIE = "sur_staff";
const MAX_AGE_SECONDS = 60 * 60 * 8;

export type StaffSession = { role: Role; name: string; exp: number };

export const isDemoMode = () => (process.env.NEXT_PUBLIC_DEMO_MODE ?? "true") !== "false";

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 32) return s;
  // A fixed development secret is acceptable only in demo mode; production must configure one.
  return isDemoMode() ? "sur-demo-only-secret-do-not-use-in-production-0001" : null;
}

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function key(s: string) {
  return crypto.subtle.importKey("raw", enc.encode(s), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function signSession(role: Role, name: string, now = Date.now()): Promise<string | null> {
  const s = secret();
  if (!s) return null;
  const payload: StaffSession = { role, name: name.slice(0, 40), exp: Math.floor(now / 1000) + MAX_AGE_SECONDS };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", await key(s), enc.encode(body));
  return `${body}.${b64url(sig)}`;
}

export async function verifySession(token: string | undefined | null, now = Date.now()): Promise<StaffSession | null> {
  const s = secret();
  if (!s || !token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(s), fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as StaffSession;
    if (!isRole(payload.role) || typeof payload.exp !== "number" || payload.exp * 1000 < now) return null;
    return payload;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};

/** Demo passcode. Shown on the login screen only while demo mode is on. */
export const demoPasscode = () => process.env.DEMO_ADMIN_PASSCODE || "sur-demo";
