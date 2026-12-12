import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as moderation } from "@/app/api/admin/moderation/route";
import { POST as ops } from "@/app/api/admin/ops/route";
import { POST as login } from "@/app/api/admin/session/route";
import { ADMIN_COOKIE, signSession } from "@/lib/server/session";
import type { Role } from "@/lib/types";

const req = async (url: string, body: unknown, role?: Role, origin?: string) => {
  const headers = new Headers({ "content-type": "application/json", host: "localhost:3000" });
  if (origin) headers.set("origin", origin);
  if (role) headers.set("cookie", `${ADMIN_COOKIE}=${await signSession(role, "Tester")}`);
  return new NextRequest(`http://localhost:3000${url}`, { method: "POST", headers, body: JSON.stringify(body) });
};

const approve = { postId: "p-pending-1", action: "approve", currentStatus: "pending" };

describe("/api/admin/moderation is enforced on the server", () => {
  it("rejects anonymous requests", async () => {
    expect((await moderation(await req("/api/admin/moderation", approve))).status).toBe(401);
  });
  it("rejects roles without community.moderate", async () => {
    expect((await moderation(await req("/api/admin/moderation", approve, "cafe_manager"))).status).toBe(403);
    expect((await moderation(await req("/api/admin/moderation", approve, "editor"))).status).toBe(403);
  });
  it("allows moderators and returns an audit entry", async () => {
    const res = await moderation(await req("/api/admin/moderation", approve, "community_moderator"));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.record.status).toBe("approved");
    expect(json.audit.action).toBe("post.approve");
  });
  it("requires a note when declining", async () => {
    expect((await moderation(await req("/api/admin/moderation", { ...approve, action: "reject" }, "community_moderator"))).status).toBe(422);
  });
  it("blocks cross-site requests", async () => {
    expect((await moderation(await req("/api/admin/moderation", approve, "community_moderator", "https://evil.example"))).status).toBe(403);
  });
  it("only recognizes approved posts", async () => {
    expect((await moderation(await req("/api/admin/moderation", { ...approve, action: "recognize", recognition: "Local Legend" }, "editor"))).status).toBe(422);
  });
});

describe("/api/admin/ops", () => {
  it("lets café managers pause ordering but not assign roles", async () => {
    expect((await ops(await req("/api/admin/ops", { op: "cafes.ordering", target: "san-clemente", value: true }, "cafe_manager"))).status).toBe(200);
    expect((await ops(await req("/api/admin/ops", { op: "roles.assign", target: "sam.mod", value: "editor" }, "cafe_manager"))).status).toBe(403);
  });
  it("never grants super admin through the API", async () => {
    expect((await ops(await req("/api/admin/ops", { op: "roles.assign", target: "sam.mod", value: "super_admin" }, "super_admin"))).status).toBe(403);
  });
  it("validates targets", async () => {
    expect((await ops(await req("/api/admin/ops", { op: "events.rsvp", target: "not-an-event", value: true }, "super_admin"))).status).toBe(400);
  });
});

describe("/api/admin/session", () => {
  it("refuses wrong passcodes and non-staff roles", async () => {
    expect((await login(await req("/api/admin/session", { passcode: "wrong", role: "editor", name: "x" }))).status).toBe(401);
    expect((await login(await req("/api/admin/session", { passcode: "sur-demo", role: "member", name: "x" }))).status).toBe(400);
  });
  it("issues an httpOnly cookie for the demo passcode", async () => {
    const res = await login(await req("/api/admin/session", { passcode: "sur-demo", role: "editor", name: "Jules" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toMatch(/HttpOnly/);
  });
});
