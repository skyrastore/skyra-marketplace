// ═══════════════════════════════════════════════════════════
// GET  /api/orders/lookup/[code]
// Public status-page lookup. Replaces the old client-side
// supabase.from("orders").select("*") — that worked because the
// orders table carried a public_read_by_code RLS policy that anon
// could use to SELECT any order including custom_data passwords,
// payment_meta, and raw DOKU payloads.
//
// This endpoint runs with the service-role key and hand-picks only
// the fields the status page actually renders. Sensitive fields that
// used to leak (passwords inside custom_data, midtrans_raw, snap token,
// payment_meta) stay on the server.
//
// For logged-in users whose user_id matches the order, full custom_data
// is returned (minus password keys) so the status page can show account
// details the user themselves typed. For guests/other users, the
// response includes custom_data with password fields redacted to "•••".
// ═══════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "edge";

// Partial mask for phone / email so a stranger who guesses a code can't
// harvest contact details. The order's owner still sees the full value
// (they're authenticated with user_id matching) — this is only for the
// anonymous "track by code" path.
function maskEmail(email: string | null): string | null {
  if (!email) return email;
  const [user, domain] = email.split("@");
  if (!domain) return "•••";
  const head = user.slice(0, 2);
  return `${head}${"•".repeat(Math.max(1, user.length - 2))}@${domain}`;
}
function maskPhone(phone: string | null): string | null {
  if (!phone) return phone;
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 4) return "••••";
  const last4 = digits.slice(-4);
  return `${phone.slice(0, 2)}••••••${last4}`;
}

// Redact custom_data for non-owners:
//   • password-shaped keys → "•••" (always, even for owner — the user
//     already knows the password they typed; admin reads real values
//     via the service-role Telegram bot)
//   • email-shaped values   → masked for non-owners (owner sees full)
//   • phone-shaped values   → masked for non-owners (owner sees full)
// Keeps usernames, servers, UIDs, login_method etc visible so the
// status page can still show "Username: abcde · Server: SEA" style
// context useful for debugging a stuck order.
const PASSWORD_KEY_RE = /pass(word)?|pwd|sandi|rahasia/i;
const EMAIL_SHAPE_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_SHAPE_RE = /^[+]?\d[\d\s-]{7,}$/;
function redactCustomData(
  custom: unknown,
  isOwner: boolean
): Record<string, unknown> | null {
  if (!custom || typeof custom !== "object") return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(custom as Record<string, unknown>)) {
    if (PASSWORD_KEY_RE.test(k)) {
      out[k] = "•••";
      continue;
    }
    if (!isOwner && typeof v === "string") {
      if (EMAIL_SHAPE_RE.test(v)) { out[k] = maskEmail(v); continue; }
      if (PHONE_SHAPE_RE.test(v)) { out[k] = maskPhone(v); continue; }
    }
    out[k] = v;
  }
  return out;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    if (!code) {
      return NextResponse.json({ error: "Missing order code" }, { status: 400 });
    }

    // Who's asking? If a Supabase JWT came along and matches the order's
    // user_id, we return full details (minus passwords). For any other
    // caller (guest, logged-in but different user) email + phone get
    // partially masked and custom_data has its password keys redacted.
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    let callerUserId: string | null = null;
    if (token) {
      const { data: userResp } = await createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      ).auth.getUser(token);
      callerUserId = userResp?.user?.id || null;
    }

    // Hand-picked columns. Never: midtrans_raw, midtrans_snap_token,
    // payment_meta, fulfill_log, uniplay_inquiry_id. These carry secrets
    // or internal state and are not needed by the status page.
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select(`
        id, order_code, game_id, game_slug, game_name,
        product_id, product_name, product_price_idr,
        supplier, entitas_id,
        phone, email, custom_data, notes,
        voucher_code, voucher_discount_idr,
        subtotal_idr, total_idr, admin_fee_idr, qty,
        payment_method, payment_channel, doku_channel,
        status, created_at, paid_at, fulfilling_at, fulfilled_at,
        expires_at, updated_at, friend_added_at, scheduled_send_at,
        refunded_at, refund_mode, user_id
      `)
      .eq("order_code", code)
      .maybeSingle();

    if (error) {
      console.error("orders lookup error:", error);
      return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
    }
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isOwner = !!callerUserId && callerUserId === order.user_id;
    const safeOrder = {
      ...order,
      // user_id is internal — don't leak it to non-owners who might be
      // probing for user existence.
      user_id: isOwner ? order.user_id : null,
      phone: isOwner ? order.phone : maskPhone(order.phone),
      email: isOwner ? order.email : maskEmail(order.email),
      custom_data: redactCustomData(order.custom_data, isOwner),
    };

    return NextResponse.json(safeOrder, {
      headers: {
        // Short cache so the polling status page doesn't hit the DB
        // every 5s per viewer. Private because the response varies by
        // caller (owner vs guest masks different fields).
        "Cache-Control": "private, max-age=10",
      },
    });
  } catch (err) {
    console.error("orders lookup fatal:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
