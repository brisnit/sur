import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { can, roleLabels, type Permission } from "@/lib/roles";
import { ADMIN_COOKIE, verifySession } from "./session";

export async function currentStaff() {
  const jar = await cookies();
  await connection(); // session expiry is checked against the request time, never a prerender time
  return verifySession(jar.get(ADMIN_COOKIE)?.value);
}

/**
 * Server-rendered permission gate for an admin page. Content for a role without the permission
 * is never sent to the browser.
 */
export async function Guard({ permission, children }: { permission: Permission; children: ReactNode }) {
  const s = await currentStaff();
  if (!s) redirect("/admin/login");
  if (!can(s.role, permission)) {
    return (
      <div className="max-w-lg rounded-sm border border-line-strong bg-paper p-6" role="alert">
        <p className="label text-rust">No access</p>
        <p className="display mt-2 text-4xl leading-none">Not part of your role</p>
        <p className="mt-3 text-sm text-muted">
          {roleLabels[s.role]} accounts don&apos;t have <code className="rounded bg-ink/5 px-1">{permission}</code>. Ask a Super Admin if you need it. This check runs on the server, so the page content was never sent.
        </p>
      </div>
    );
  }
  return children;
}
