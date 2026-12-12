import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import { liveConditions, sampleConditions } from "@/lib/conditions";

async function cachedLive(region: string) {
  "use cache";
  cacheLife("minutes");
  return liveConditions(region);
}

/**
 * GET /api/conditions?region=san-clemente
 * Returns sample data unless CONDITIONS_PROVIDER=open-meteo. On provider failure we fall back to
 * clearly-labelled sample data and say so — never silently.
 */
export async function GET(request: NextRequest) {
  const region = request.nextUrl.searchParams.get("region") ?? "san-clemente";
  const provider = process.env.CONDITIONS_PROVIDER ?? "sample";
  if (provider === "open-meteo") {
    try {
      return Response.json(await cachedLive(region), { headers: { "Cache-Control": "public, max-age=300" } });
    } catch (e) {
      return Response.json({ ...sampleConditions(region), attribution: `Live provider unavailable (${(e as Error).message}). Showing sample conditions.` });
    }
  }
  return Response.json(sampleConditions(region));
}
