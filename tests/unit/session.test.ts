import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "@/lib/server/session";
import { can, rolePermissions } from "@/lib/roles";

describe("staff session", () => {
  it("round-trips a signed session", async () => {
    const t = await signSession("community_moderator", "Sam");
    const s = await verifySession(t);
    expect(s?.role).toBe("community_moderator");
    expect(s?.name).toBe("Sam");
  });

  it("rejects tampered payloads", async () => {
    const t = (await signSession("cafe_manager", "Dee"))!;
    const [body, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ role: "super_admin", name: "Dee", exp: 9999999999 })).toString("base64url");
    expect(await verifySession(`${forged}.${sig}`)).toBeNull();
    expect(await verifySession(`${body}.AAAA`)).toBeNull();
    expect(await verifySession("garbage")).toBeNull();
  });

  it("rejects expired sessions", async () => {
    const t = await signSession("editor", "Jules", Date.now() - 9 * 3600_000);
    expect(await verifySession(t)).toBeNull();
  });
});

describe("role matrix", () => {
  it("gives members and athletes no admin powers", () => {
    expect(rolePermissions.member).toEqual([]);
    expect(rolePermissions.athlete).toEqual([]);
    expect(can("member", "admin.access")).toBe(false);
  });

  it("reserves role assignment for super admins", () => {
    for (const r of Object.keys(rolePermissions) as (keyof typeof rolePermissions)[]) expect(can(r, "roles.assign")).toBe(r === "super_admin");
  });
});
