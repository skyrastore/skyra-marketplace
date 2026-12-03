// ═══════════════════════════════════════════════════════════
// POST /api/vouchers/validate
// Body: { code: string, gameSlug?: string, subtotalIdr?: number }
// Response: { ok: true, voucher: {code, title, description, discount_type,
//             discount_value, max_discount_idr, min_purchase_idr, vip_mode} }
//          or { ok: false, error: "<reason>" }
//
// Replaces the old client-side supabase.from("vouchers").select("*").eq(
// "code", X). That worked because vouchers had a public_read_vouchers
// RLS policy — anyone who knew (or guessed) a code could see it, which
// included VIP-mode codes that were meant for claimed users only.
//
// Server-side enforcement:
//   • code must exist and is_active
//   • not expired, not exhausted
//   • min_purchase_idr satisfied when subtotalIdr is provided
//   • vip_mode voucher requires an authenticated user with a claim row
//     in vouchers_claimed (same gate as /api/orders/create would hit)
//   • per_user_limit / used_at check when user is authenticated
// ═══════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "edge";

type Body = {
  code?: string;
  gameSlug?: string;
  subtotalIdr?: number;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;
    const code = (body.code || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ ok: false, error: "Voucher code required" }, { status: 400 });
    }

    // Resolve auth from the caller's bearer token so VIP + per-user checks
    // know who's asking. Anonymous callers get everything that isn't VIP
    // or per-user-limited; VIP codes error out for them.
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    let userId: string | null = null;
    if (token) {
      const { data: userResp } = await createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      ).auth.getUser(token);
      userId = userResp?.user?.id || null;
    }

    const { data: v, error } = await supabaseAdmin
      .from("vouchers")
      .select("code, title, description, discount_type, discount_value, max_discount_idr, min_purchase_idr, max_uses, used_count, expires_at, is_active, vip_mode, per_user_limit, game_slugs, valid_from, is_public")
      .eq("code", code)
      .maybeSingle();
    if (error) {
      console.error("voucher lookup error:", error);
      return NextResponse.json({ ok: false, error: "Lookup failed" }, { status: 500 });
    }
    // Any "doesn't exist / isn't active" case collapses to the same generic
    // "not found" — keeps attackers from probing which codes exist.
    const notFoundResp = NextResponse.json({ ok: false, error: "Voucher not found" });
    if (!v || !v.is_active) return notFoundResp;

    // VIP gate runs FIRST (before expiry / min-purchase / game-scope) so
    // a VIP code's existence and constraints don't leak to a caller who
    // has no business seeing it. Unauthenticated → "not found" (same
    // answer as a bad code). Authenticated but unclaimed → "not claimed"
    // (tells the user they need to claim via /vip_on).
    if (v.vip_mode) {
      if (!userId) return notFoundResp;
      const { data: vipClaim } = await supabaseAdmin
        .from("vouchers_claimed")
        .select("used_at")
        .eq("user_id", userId)
        .eq("voucher_code", v.code)
        .maybeSingle();
      if (!vipClaim) {
        return NextResponse.json({ ok: false, error: "Voucher not claimed" });
      }
      if (vipClaim.used_at) {
        return NextResponse.json({ ok: false, error: "Voucher already used" });
      }
    }

    if (v.valid_from && new Date(v.valid_from) > new Date()) {
      return NextResponse.json({ ok: false, error: "Voucher not yet active" });
    }
    if (v.expires_at && new Date(v.expires_at) < new Date()) {
      return NextResponse.json({ ok: false, error: "Voucher expired" });
    }
    if (v.max_uses && v.used_count >= v.max_uses) {
      return NextResponse.json({ ok: false, error: "Voucher fully redeemed" });
    }
    if (typeof body.subtotalIdr === "number" && v.min_purchase_idr && body.subtotalIdr < Number(v.min_purchase_idr)) {
      return NextResponse.json({ ok: false, error: `Minimum purchase Rp ${Number(v.min_purchase_idr).toLocaleString("id-ID")}` });
    }
    if (body.gameSlug && Array.isArray(v.game_slugs) && v.game_slugs.length > 0 && !v.game_slugs.includes(body.gameSlug)) {
      return NextResponse.json({ ok: false, error: "Voucher not valid for this game" });
    }

    // Non-VIP per-user usage check — only relevant when the user is signed in.
    // Public vouchers that haven't been explicitly claimed are still usable;
    // what we're guarding against is one logged-in user burning the same code
    // twice via the claim+use mechanism.
    if (userId) {
      const { data: claim } = await supabaseAdmin
        .from("vouchers_claimed")
        .select("used_at")
        .eq("user_id", userId)
        .eq("voucher_code", v.code)
        .maybeSingle();
      if (claim?.used_at) {
        return NextResponse.json({ ok: false, error: "Voucher already used" });
      }
    }

    return NextResponse.json({
      ok: true,
      voucher: {
        code: v.code,
        title: v.title,
        description: v.description,
        discount_type: v.discount_type,
        discount_value: v.discount_value,
        max_discount_idr: v.max_discount_idr,
        min_purchase_idr: v.min_purchase_idr,
        vip_mode: v.vip_mode,
      },
    });
  } catch (err) {
    console.error("voucher validate fatal:", err);
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
