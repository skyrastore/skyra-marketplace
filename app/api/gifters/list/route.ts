// ═══════════════════════════════════════════════════════════
// GET /api/gifters/list?totalIdr=<number>
// Returns gifters with their remaining USD balance so the sky-via-gift
// checkout page can offer the "sudah berteman dgn X" preselect dropdown.
// Only gifters who can actually cover `totalIdr` are returned when totalIdr
// is given — the dropdown shouldn't offer an impossible choice.
//
// Response: { gifters: [{name, sisa_usd, rate_idr, usd_needed}], fetched_at }
// On fetch failure: { gifters: [], error }
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { fetchGifters } from "@/lib/gifters";

export const runtime = "edge";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const totalRaw = url.searchParams.get("totalIdr");
  const totalIdr = totalRaw ? Math.max(0, Number(totalRaw) || 0) : 0;

  const res = await fetchGifters();
  if (!res.success) {
    return NextResponse.json(
      { gifters: [], fetched_at: null, error: res.error },
      { status: 200 },
    );
  }

  const active = res.gifters.filter((g) => g.sisa_usd > 0 && g.rate_idr > 0);
  const withNeed = active.map((g) => ({
    name: g.name,
    sisa_usd: g.sisa_usd,
    rate_idr: g.rate_idr,
    usd_needed: totalIdr > 0 ? totalIdr / g.rate_idr : 0,
  }));

  // Only expose gifters that can cover the order; otherwise the dropdown
  // would let the buyer pick someone who then fails the picker fallback.
  // name-only exposure — no internal balances needed on the wire beyond
  // what the UI uses to render "Gifter A (sisa $42)".
  const payload = totalIdr > 0
    ? withNeed.filter((g) => g.sisa_usd + 1e-6 >= g.usd_needed)
    : withNeed;

  return NextResponse.json({ gifters: payload, fetched_at: res.fetched_at });
}
