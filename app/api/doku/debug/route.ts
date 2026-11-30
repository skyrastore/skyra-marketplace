// Temporary diagnostic endpoint — remove after DOKU integration stable.
// GET /api/doku/debug?amount=10000&order=TEST-123
// Returns success, error message, or stack trace so we can see what crashes
// inside createCheckoutSession in the live CF Pages environment.

import { NextResponse } from "next/server";
import { createCheckoutSession, DOKU_API_BASE } from "@/lib/doku";
import { env } from "@/lib/env";

export const runtime = "edge";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const amount = Number(url.searchParams.get("amount") || 10000);
  const orderCode = url.searchParams.get("order") || `DEBUG-${Date.now()}`;

  // Check env presence (don't leak the actual secret)
  const envCheck = {
    DOKU_CLIENT_ID_set: !!env("DOKU_CLIENT_ID"),
    DOKU_SECRET_KEY_set: !!env("DOKU_SECRET_KEY"),
    DOKU_CLIENT_ID_prefix: (env("DOKU_CLIENT_ID") || "").slice(0, 8),
    api_base: DOKU_API_BASE,
  };

  try {
    const result = await createCheckoutSession({
      orderCode,
      grossAmount: amount,
      itemName: "Debug test item",
      callbackUrl: `${url.origin}/`,
      notificationUrlOverride: `${url.origin}/api/doku/notification`,
    });
    return NextResponse.json({
      ok: true,
      envCheck,
      result: {
        paymentUrl: result.paymentUrl,
        tokenId: result.tokenId,
        sessionId: result.sessionId,
      },
    });
  } catch (err) {
    const e = err as Error;
    return NextResponse.json(
      {
        ok: false,
        envCheck,
        error: e.message,
        name: e.name,
        stack: e.stack?.split("\n").slice(0, 8).join("\n"),
      },
      { status: 500 }
    );
  }
}
