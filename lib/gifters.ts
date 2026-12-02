// ═══════════════════════════════════════════════════════════
// Gifter balances + auto-pick (sky-via-gift only)
//
// Source of truth lives in the owner's Sheet, exposed via Apps Script
// ?action=gifters. This module hits that endpoint directly from the edge
// runtime so /api/orders/create can assign a gifter at checkout time
// instead of leaving the choice to the Telegram admin post-payment.
//
// Returns { gifters: [{name, sisa_usd, rate_idr}], count, fetched_at }.
// ═══════════════════════════════════════════════════════════

import { env } from "./env";

export type Gifter = {
  name: string;
  sisa_usd: number;
  rate_idr: number;
};

export type GifterFetchResult =
  | { success: true; gifters: Gifter[]; fetched_at: string | null }
  | { success: false; gifters: []; fetched_at: null; error: string };

export async function fetchGifters(): Promise<GifterFetchResult> {
  // Trim on both so a paste with trailing whitespace/newline into Cloudflare
  // Pages env doesn't silently become "Unauthorized" from Apps Script's side.
  const url = env("APPS_SCRIPT_URL")?.trim();
  const secret = env("APPS_SCRIPT_SECRET")?.trim();
  if (!url || !secret) {
    return { success: false, gifters: [], fetched_at: null, error: "APPS_SCRIPT not configured" };
  }
  try {
    const u = `${url}?action=gifters&key=${encodeURIComponent(secret)}`;
    const res = await fetch(u, { redirect: "follow" });
    const data = (await res.json()) as {
      gifters?: Gifter[];
      fetched_at?: string;
      error?: string;
    };
    if (data.error) return { success: false, gifters: [], fetched_at: null, error: data.error };
    const list = Array.isArray(data.gifters) ? data.gifters : [];
    return { success: true, gifters: list, fetched_at: data.fetched_at ?? null };
  } catch (e) {
    return { success: false, gifters: [], fetched_at: null, error: (e as Error).message };
  }
}

export type PickResult =
  | {
      assigned: true;
      gifter_name: string;
      sisa_usd: number;
      rate_idr: number;
      usd_needed: number;
      from_preselect: boolean;
    }
  | { assigned: false; reason: "no_fit" | "fetch_failed"; error?: string };

// First-fit-decreasing by remaining balance ascending: pick the gifter with
// the SMALLEST sisa that still fits the order. Minimises fragmentation so a
// big-saldo gifter is kept available for a later big order.
//
// Preselect short-circuit: if the buyer already friended a specific gifter
// and checked the "sudah berteman dgn X" option, use X when X has enough,
// even if X isn't the smallest fit. The buyer earns the 72h skip by having
// pre-committed to that gifter (handled downstream — friend_added_at gets
// backfilled to paid_at).
export function pickGifter(
  gifters: Gifter[],
  totalIdr: number,
  preselectedName: string | null,
): PickResult {
  const active = gifters.filter((g) => g.sisa_usd > 0 && g.rate_idr > 0);
  if (!active.length) return { assigned: false, reason: "no_fit" };

  if (preselectedName) {
    const pre = active.find(
      (g) => g.name.toLowerCase() === preselectedName.toLowerCase(),
    );
    if (pre) {
      const usdNeeded = totalIdr / pre.rate_idr;
      if (pre.sisa_usd + 1e-6 >= usdNeeded) {
        return {
          assigned: true,
          gifter_name: pre.name,
          sisa_usd: pre.sisa_usd,
          rate_idr: pre.rate_idr,
          usd_needed: usdNeeded,
          from_preselect: true,
        };
      }
    }
  }

  const candidates = active
    .map((g) => ({ ...g, usd_needed: totalIdr / g.rate_idr }))
    .filter((g) => g.sisa_usd + 1e-6 >= g.usd_needed)
    .sort((a, b) => a.sisa_usd - b.sisa_usd);

  if (!candidates.length) return { assigned: false, reason: "no_fit" };
  const pick = candidates[0];
  return {
    assigned: true,
    gifter_name: pick.name,
    sisa_usd: pick.sisa_usd,
    rate_idr: pick.rate_idr,
    usd_needed: pick.usd_needed,
    from_preselect: false,
  };
}
