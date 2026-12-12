import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySession } from "@/lib/server/session";
import { can } from "@/lib/roles";

/**
 * First line of defence for the staff portal. Every /api/admin route and the console layout check
 * the session again on the server, and in production RLS checks it a third time.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/api/admin/session") return NextResponse.next();

  const session = await verifySession(req.cookies.get(ADMIN_COOKIE)?.value);
  const ok = session && can(session.role, "admin.access");
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not signed in to the staff portal." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
