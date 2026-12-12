"use client";

import { Logo } from "@/components/brand/Logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ArrowUpRight } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Toaster } from "@/components/shell/Toaster";
import { can } from "@/lib/roles";
import type { Role } from "@/lib/types";
import { adminNav } from "./nav";

type Staff = { role: Role; roleLabel: string; name: string };
const StaffCtx = createContext<Staff | null>(null);
export const useStaff = () => useContext(StaffCtx)!;

export function ConsoleChrome({ staff, children }: { staff: Staff; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const items = adminNav.filter((i) => can(staff.role, i.permission));

  async function signOut() {
    setLeaving(true);
    await fetch("/api/admin/session", { method: "DELETE" });
    router.replace("/admin/login");
  }

  return (
    <StaffCtx.Provider value={staff}>
      <div className="min-h-dvh bg-paper text-ink lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="bg-espresso text-paper lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
          <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block lg:py-6">
            <Link href="/admin" className="block">
              <Logo className="h-8" />
              <span className="label ml-2 text-paper/60 lg:mt-3 lg:ml-0 lg:block">Staff portal · demo</span>
            </Link>
            <Link href="/" className="label flex items-center gap-1 text-paper/70 hover:text-paper lg:mt-4">
              View site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <nav aria-label="Admin" className="overflow-x-auto border-t border-paper/10 lg:border-0">
            <ul className="flex gap-1 px-3 py-2 lg:flex-col lg:px-3 lg:py-0">
              {items.map((i) => {
                const on = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={on ? "page" : undefined}
                      className={`flex items-center gap-2.5 whitespace-nowrap rounded-sm px-3 py-2.5 text-sm transition-colors ${on ? "bg-paper text-espresso" : "text-paper/75 hover:bg-paper/10 hover:text-paper"}`}
                    >
                      <i.icon className="h-4 w-4 shrink-0" aria-hidden /> {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="hidden border-t border-paper/10 p-5 lg:mt-6 lg:block">
            <p className="text-sm font-semibold">{staff.name}</p>
            <p className="label text-paper/60">{staff.roleLabel}</p>
            <button type="button" onClick={signOut} disabled={leaving} className="label mt-4 flex items-center gap-1.5 text-paper/80 hover:text-paper">
              <LogOut className="h-4 w-4" aria-hidden /> {leaving ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 lg:hidden">
            <p className="text-sm">
              <strong>{staff.name}</strong> <span className="text-muted">· {staff.roleLabel}</span>
            </p>
            <button type="button" onClick={signOut} disabled={leaving} className="label flex items-center gap-1.5">
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </div>
          <div className="border-b border-line bg-sunrise/30 px-5 py-2 text-xs lg:px-10">
            Demonstration console. Decisions are authorized by the server, then stored on this device. Nothing here changes a live system.
          </div>
          <main id="main" className="px-5 py-8 lg:px-10 lg:py-10">
            {children}
          </main>
        </div>
      </div>
      <Toaster />
    </StaffCtx.Provider>
  );
}

export function Can({ p, children }: { p: Parameters<typeof can>[1]; children: ReactNode }) {
  const s = useStaff();
  return can(s.role, p) ? <>{children}</> : null;
}

export function AdminHead({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="label text-accent-text">{kicker}</p>
        <h1 className="display mt-1 text-5xl leading-none md:text-6xl">{title}</h1>
      </div>
      {children}
    </header>
  );
}
