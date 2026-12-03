import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { createCheckoutSession } from "@/lib/doku";
import { findChannel, computeChannelFee, isChannelEligible } from "@/lib/doku-channels";
import { env } from "@/lib/env";
import { ENABLE_WALLET_TOPUP } from "@/lib/feature-flags";

export const runtime = "edge";

// Valid topup nominals (in IDR). Cliped server-side to prevent abuse.
const ALLOWED_AMOUNTS = new Set([10_000, 25_000, 50_000, 100_000, 200_000, 500_000, 1_000_000]);

export async function POST(req: Request) {
  if (!ENABLE_WALLET_TOPUP) {
    return NextResponse.json({ error: "wallet_topup_disabled" }, { status: 403 });
  }

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as {
    amount?: number;
    paymentMethod?: "doku" | "paypal" | "wise";
    dokuChannel?: string;
  };
  const amount = Number(body.amount ?? 0);
  if (!ALLOWED_AMOUNTS.has(amount)) {
    return NextResponse.json({ error: "invalid_amount", allowed: [...ALLOWED_AMOUNTS] }, { status: 400 });
  }
  const paymentMethod = body.paymentMethod ?? "doku";

  // Auth: resolve user from their JWT
  const userClient = createClient(env("NEXT_PUBLIC_SUPABASE_URL")!, env("NEXT_PUBLIC_SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u } = await userClient.auth.getUser();
  if (!u?.user) return NextResponse.json({ error: "invalid_token" }, { status: 401 });

  // Build DOKU invoice_number: WLT-<short>-<ts>. Short random so not guessable.
  // (wallet_topups.midtrans_order_id column reused for DOKU invoice_number.)
  const nonce = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  const invoiceNumber = `WLT-${nonce}-${Date.now().toString(36)}`;

  const admin = getSupabaseAdmin();

  // ═══ BRANCH: PayPal / Wise (manual confirmation by admin) ═══
  // Wallet always credits in IDR. PayPal amount is shown in USD (incl.
  // 5% + $0.30 fee); once admin confirms transfer, the IDR amount is
  // what lands in the wallet.
  if (paymentMethod === "paypal" || paymentMethod === "wise") {
    let usdAmount: number | null = null;
    if (paymentMethod === "paypal") {
      const { data: sRows } = await admin.from("settings").select("key,value");
      const s: Record<string, string> = Object.fromEntries(
        (sRows ?? []).map((r: { key: string; value: string }) => [r.key, r.value]),
      );
      const rate = Number(s.usd_rate) || 15500;
      const pct = Number(s.paypal_fee_pct) || 0.05;
      const flat = Number(s.paypal_fee_flat_usd) || 0.3;
      const base = amount / rate;
      const fee = base * pct + flat;
      usdAmount = Math.round((base + fee) * 100) / 100;
    }

    const { error: insErr } = await admin.from("wallet_topups").insert({
      midtrans_order_id: invoiceNumber,
      user_id: u.user.id,
      amount_idr: amount,
      status: "pending",
      payment_method: paymentMethod,
      payment_meta: {
        method: paymentMethod,
        usd_total: usdAmount,
        idr_total: amount,
        non_refundable: true,
      },
    });
    if (insErr) return NextResponse.json({ error: insErr.message }, { status: 500 });

    return NextResponse.json({ manual: true, order_id: invoiceNumber, usdTotal: usdAmount });
  }

  // ═══ BRANCH: DOKU auto checkout ═══
  // Customer picked a channel in Skyra UI; look it up, add admin fee to the
  // DOKU gross amount so the wallet still credits the full `amount` IDR.
  if (!body.dokuChannel) {
    return NextResponse.json({ error: "Choose a payment channel first" }, { status: 400 });
  }
  const channel = findChannel(body.dokuChannel);
  if (!channel) {
    return NextResponse.json({ error: `Unknown payment channel: ${body.dokuChannel}` }, { status: 400 });
  }
  if (!isChannelEligible(channel, amount)) {
    return NextResponse.json(
      { error: `${channel.label} requires a minimum of Rp ${channel.minAmount!.toLocaleString("id-ID")}` },
      { status: 400 },
    );
  }
  const adminFee = computeChannelFee(channel, amount);
  const grossWithFee = amount + adminFee;

  // Pre-register the topup so webhook can trust the amount / user binding.
  const { error: insErr } = await admin.from("wallet_topups").insert({
    midtrans_order_id: invoiceNumber,
    user_id: u.user.id,
    amount_idr: amount,
    status: "pending",
    payment_method: "doku",
    doku_channel: channel.id,
    admin_fee_idr: adminFee,
  });
  if (insErr) return NextResponse.json({ error: insErr.message }, { status: 500 });

  const email = u.user.email || `${u.user.id}@skyra.id`;
  const name = (u.user.user_metadata?.full_name as string | undefined) || email.split("@")[0];

  try {
    const origin = new URL(req.url).origin;
    const checkout = await createCheckoutSession({
      orderCode: invoiceNumber,
      grossAmount: grossWithFee,
      itemName: `Topup Saldo Skyra Rp${amount.toLocaleString("id-ID")}`,
      customerName: name,
      customerEmail: email,
      expiryMinutes: 60,
      callbackUrl: `${origin}/saldo`,
      notificationUrlOverride: `${origin}/api/doku/notification`,
      paymentMethodTypes: [channel.id],
    });
    return NextResponse.json({
      paymentUrl: checkout.paymentUrl,
      order_id: invoiceNumber,
      baseIdr: amount,
      adminFee,
      totalIdr: grossWithFee,
      channel: channel.id,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
