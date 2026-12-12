import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rolePermissions } from "@/lib/roles";

describe("database seed", () => {
  it("role_permissions in supabase/seed.sql match src/lib/roles.ts", () => {
    const sql = readFileSync("supabase/seed.sql", "utf8");
    const rows = new Set([...sql.matchAll(/\('([a-z_]+)', '([a-z.]+)'\)/g)].map((m) => `${m[1]}:${m[2]}`));
    const expected = new Set(Object.entries(rolePermissions).flatMap(([r, ps]) => ps.map((p) => `${r}:${p}`)));
    expect([...expected].filter((x) => !rows.has(x))).toEqual([]);
    expect([...rows].filter((x) => x.includes(".") && !expected.has(x))).toEqual([]);
  });
});
