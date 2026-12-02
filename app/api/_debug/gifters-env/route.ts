// ═══════════════════════════════════════════════════════════
// TEMPORARY diagnostic route — delete once sky-via-gift auto-pick is
// confirmed healthy in prod. Returns env-var shape without exposing the
// full value: length, first 4 chars, last 4 chars. Enough to catch a
// paste typo or a trailing newline from the Cloudflare env UI; not
// enough to leak the secret.
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { env } from "@/lib/env";

export const runtime = "edge";

function shape(v: string | undefined) {
  if (!v) return { set: false };
  return {
    set: true,
    length: v.length,
    trimmed_length: v.trim().length,
    has_trailing_ws: v !== v.trimEnd(),
    has_leading_ws: v !== v.trimStart(),
  };
}

export async function GET() {
  return NextResponse.json({
    APPS_SCRIPT_URL: shape(env("APPS_SCRIPT_URL")),
    APPS_SCRIPT_SECRET: shape(env("APPS_SCRIPT_SECRET")),
  });
}
