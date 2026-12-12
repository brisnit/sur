import { connection } from "next/server";
import { integrationStatus } from "@/lib/integrations/status";
import { isDemoMode } from "@/lib/server/session";

/** GET /api/health — liveness plus which integrations are connected. Never includes secret values. */
export async function GET() {
  await connection();
  return Response.json(
    { ok: true, demoMode: isDemoMode(), integrations: integrationStatus().map(({ id, name, state }) => ({ id, name, state })), at: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
