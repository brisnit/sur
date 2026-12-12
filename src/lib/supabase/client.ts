"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Browser client. Returns null in demo mode so callers fall back to the on-device store. */
export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}
