// ═══════════════════════════════════════════════════════════
// POST /api/orders/create
// Body: { gameSlug, productId, phone?, email?, customData, notes?,
//         voucherCode?, qty?, paymentMethod? }
// paymentMethod: "doku" | "wallet" | "paypal" | "wise"  (default: "doku")
// Response (doku):   { orderCode, paymentUrl, totalIdr, voucherDiscount }
// Response (wallet): { orderCode, totalIdr, paid: true, newBalance }
// Response (paypal): { orderCode, totalIdr, usdTotal, manual: true }
// Response (wise):   { orderCode, totalIdr, manual: true }
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createCheckoutSession } from "@/lib/doku";
import { findChannel, computeChannelFee, isChannelEligible } from "@/lib/doku-channels";
import {
  findIpaymuChannel,
  computeIpaymuFee,
  isIpaymuChannelEligible,
} from "@/lib/ipaymu-channels";
import { bridgeCreatePayment } from "@/lib/gateway-bridge";
import { env } from "@/lib/env";
import { fetchGifters, pickGifter } from "@/lib/gifters";

export const runtime = "edge";

type CreateOrderBody = {
  gameSlug: string;
  productId: string;
  phone?: string;
  email?: string;
  customData?: Record<string, unknown>;
  notes?: string;
  voucherCode?: string;
  qty?: number;
  // "doku" | "wallet" | "paypal" | "wise". Older clients may still pass
  // `useWallet: true` — kept as an alias for `paymentMethod: "wallet"`.
  paymentMethod?: "doku" | "wallet" | "paypal" | "wise";
  useWallet?: boolean;
  // DOKU channel id (from DOKU_CHANNELS). Required when paymentMethod === "doku"
  // AND Settings.active_payment_gateway = "doku".
  dokuChannel?: string;
  // iPaymu channel id (from IPAYMU_CHANNELS). Required when paymentMethod === "doku"
  // AND Settings.active_payment_gateway = "ipaymu". The paymentMethod field
  // stays "doku" so older clients don't break; the gateway switch is driven
  // server-side by Settings, not by the client.
  ipaymuChannel?: string;
  // Sky-via-gift add-on: gifter opens the friendship bracket (10 candles).
  // Server computes the price from this flag and ignores any client-supplied
  // total.
  addonFriendshipOpened?: boolean;
};

const SKY_GIFT_FRIENDSHIP_OPEN_IDR = 5000;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateOrderBody;

    if (!body.gameSlug || !body.productId) {
      return NextResponse.json({ error: "gameSlug & productId are required" }, { status: 400 });
    }

    // ─── Resolve auth user (optional — guest checkout stays supported) ───
    const auth = req.headers.get("authorization") ?? "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    let userId: string | null = null;
    let userEmail: string | null = null;
    if (token) {
      const userClient = createClient(env("NEXT_PUBLIC_SUPABASE_URL")!, env("NEXT_PUBLIC_SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: u } = await userClient.auth.getUser();
      if (u?.user) {
        userId = u.user.id;
        userEmail = u.user.email ?? null;
      }
    }

    // Resolve payment method once (default DOKU). `useWallet: true` from
    // older clients is treated as `paymentMethod: "wallet"`.
    const paymentMethod: "doku" | "wallet" | "paypal" | "wise" =
      body.paymentMethod ?? (body.useWallet ? "wallet" : "doku");

    // Wallet pay requires auth
    if (paymentMethod === "wallet" && !userId) {
      return NextResponse.json({ error: "Log in first to pay with your Balance" }, { status: 401 });
    }

    // ─── Contact validation ───
    // If paying with wallet AND signed in, we can lean on the user's email so
    // the phone/email requirement doesn't double-up as a guest-checkout gate.
    const rawPhone = (body.phone || "").trim();
    const rawEmail = (body.email || userEmail || "").trim();
    const cleanPhone = rawPhone ? rawPhone.replace(/[^\d+]/g, "") : "";
    const cleanEmail = rawEmail.toLowerCase();

    const phoneValid = cleanPhone && cleanPhone.replace(/\D/g, "").length >= 8;
    const emailValid = cleanEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail);

    if (!phoneValid && !emailValid) {
      return NextResponse.json({ error: "Enter a valid WhatsApp number (min 8 digits) or Email" }, { status: 400 });
    }

    // ─── Fetch game + product ───
    const { data: game, error: gameErr } = await supabaseAdmin
      .from("games")
      .select("id, name, slug, is_active")
      .eq("slug", body.gameSlug)
      .single();

    if (gameErr || !game || !game.is_active) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    const { data: product, error: prodErr } = await supabaseAdmin
      .from("products")
      .select("id, name, price_idr, price_vip_idr, supplier, supplier_sku, is_available, game_id")
      .eq("id", body.productId)
      .single();

    if (prodErr || !product || product.game_id !== game.id) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    if (!product.is_available) {
      return NextResponse.json({ error: "Out of stock — this item is currently unavailable. Refresh the page or pick another denomination." }, { status: 409 });
    }

    // ─── Qty ───
    const qty = product.supplier === "manual"
      ? Math.max(1, Math.min(100, Math.floor(Number(body.qty) || 1)))
      : 1;

    // ─── VIP detection (via claimed vip_mode voucher) ───
    // A VIP user owns an active voucher with vip_mode=true that lists this
    // game's slug in game_slugs. If so, we price the order at price_vip_idr
    // instead of price_idr (exact rate swap, no %/fixed discount applied).
    let isVipOrder = false;
    let vipVoucherCode: string | null = null;
    if (userId && product.price_vip_idr) {
      const { data: vipClaim } = await supabaseAdmin
        .from("vouchers_claimed")
        .select("voucher_code, voucher:vouchers!inner(code, is_active, vip_mode, game_slugs)")
        .eq("user_id", userId)
        .maybeSingle();
      const v = (vipClaim as unknown as { voucher?: { is_active: boolean; vip_mode: boolean; game_slugs: string[] | null } } | null)?.voucher;
      if (v?.is_active && v.vip_mode && (!v.game_slugs || v.game_slugs.length === 0 || v.game_slugs.includes(game.slug))) {
        isVipOrder = true;
        vipVoucherCode = (vipClaim as { voucher_code: string }).voucher_code;
      }
    }

    // Price per unit: VIP price when eligible, otherwise NON VIP
    const unitPrice = isVipOrder && product.price_vip_idr ? product.price_vip_idr : product.price_idr;
    // Sky-via-gift add-on surcharge. Only honoured for sky-via-gift so the
    // flag silently no-ops if a non-gift client sends it.
    const addonFriendship =
      game.slug === "sky-via-gift" && body.addonFriendshipOpened === true
        ? SKY_GIFT_FRIENDSHIP_OPEN_IDR
        : 0;
    const subtotal = unitPrice * qty + addonFriendship;

    // ─── Regular voucher (non-VIP). Skip if VIP already applied — stacking
    // regular voucher ON TOP of VIP rate is a loss leader we don't want. ───
    let voucherDiscount = 0;
    let voucherCode: string | null = isVipOrder ? vipVoucherCode : null;
    if (body.voucherCode && !isVipOrder) {
      const code = body.voucherCode.trim().toUpperCase();
      const { data: voucher } = await supabaseAdmin
        .from("vouchers")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .maybeSingle();

      if (voucher && !voucher.vip_mode) {
        const now = new Date();
        const expired = voucher.expires_at && new Date(voucher.expires_at) < now;
        const maxed = voucher.max_uses && voucher.used_count >= voucher.max_uses;
        const belowMin = voucher.min_purchase_idr && subtotal < voucher.min_purchase_idr;

        let claimedOK = true;
        if (userId) {
          const { data: claim } = await supabaseAdmin
            .from("vouchers_claimed")
            .select("voucher_code, used_at")
            .eq("user_id", userId)
            .eq("voucher_code", code)
            .maybeSingle();
          claimedOK = !!claim && !claim.used_at;
        }

        if (!expired && !maxed && !belowMin && claimedOK) {
          if (voucher.discount_type === "percentage") {
            voucherDiscount = Math.floor((subtotal * voucher.discount_value) / 100);
            if (voucher.max_discount_idr && voucherDiscount > voucher.max_discount_idr) {
              voucherDiscount = voucher.max_discount_idr;
            }
          } else {
            voucherDiscount = voucher.discount_value;
          }
          voucherCode = code;
        }
      }
    }

    const total = Math.max(0, subtotal - voucherDiscount);

    // ─── Sky-via-gift: auto-pick gifter at checkout ───
    // One cart = one gifter (buyer only needs to friend one). Pick the
    // smallest-sisa gifter that still covers the IDR total (converted per
    // their own rate). If buyer pre-committed to a specific gifter via the
    // "sudah berteman dgn X" option, honour that when X has enough.
    //
    // Fail-open: Apps Script down or nobody fits → order still goes through
    // as pending_payment, flagged `needs_admin_pick` for the Telegram bot.
    const extraCustom: Record<string, unknown> = {};
    if (game.slug === "sky-via-gift") {
      const giftFetch = await fetchGifters();
      const preselectedRaw = (body.customData as Record<string, unknown> | undefined)
        ?.preselected_gifter_name;
      const preselected = typeof preselectedRaw === "string" && preselectedRaw.trim()
        ? preselectedRaw.trim()
        : null;

      if (!giftFetch.success) {
        extraCustom.needs_admin_pick = true;
        extraCustom.gifter_fetch_failed = true;
        console.warn(`[orders/create] gifters fetch failed: ${giftFetch.error}`);
      } else {
        const pick = pickGifter(giftFetch.gifters, total, preselected);
        if (pick.assigned) {
          extraCustom.gifter_code = pick.gifter_name;
          extraCustom.gifter_sisa_usd_at_pick = pick.sisa_usd;
          extraCustom.gifter_rate_idr_at_pick = pick.rate_idr;
          extraCustom.gifter_usd_needed = Number(pick.usd_needed.toFixed(2));
          extraCustom.friend_preselected = pick.from_preselect;
        } else {
          extraCustom.needs_admin_pick = true;
        }
      }
      if (addonFriendship > 0) {
        extraCustom.addon_friendship_opened = true;
        extraCustom.addon_friendship_price_idr = addonFriendship;
      }
    }

    // ─── Generate order_code ───
    const { data: codeData, error: codeErr } = await supabaseAdmin.rpc("generate_order_code");
    if (codeErr || !codeData) {
      return NextResponse.json({ error: "Failed to generate order code" }, { status: 500 });
    }
    const orderCode = codeData as string;

    // Common order payload
    const baseOrder = {
      order_code: orderCode,
      user_id: userId,
      game_id: game.id,
      game_slug: game.slug,
      game_name: game.name,
      product_id: product.id,
      product_name: product.name,
      product_price_idr: product.price_idr,
      supplier: product.supplier,
      supplier_sku: product.supplier_sku,
      phone: phoneValid ? cleanPhone : null,
      email: emailValid ? cleanEmail : null,
      custom_data: { ...(body.customData || {}), ...extraCustom },
      notes: body.notes || null,
      voucher_code: voucherCode,
      voucher_discount_idr: voucherDiscount,
      subtotal_idr: subtotal,
      total_idr: total,
      qty,
    };

    // ═══ BRANCH A: Pay with Wallet ═══
    if (paymentMethod === "wallet") {
      // Insert order first (status=paid), then deduct via RPC. If RPC fails
      // we roll back the order row to keep ledger + orders consistent.
      // Sky-via-gift preselect: no 72h wait, so friend_added_at =
      // scheduled_send_at = paid_at from the start.
      const paidAt = new Date().toISOString();
      const preselectFastPath =
        game.slug === "sky-via-gift" && extraCustom.friend_preselected === true;
      const { data: orderRow, error: insErr } = await supabaseAdmin
        .from("orders")
        .insert({
          ...baseOrder,
          payment_method: "wallet",
          status: "paid",
          paid_at: paidAt,
          ...(preselectFastPath
            ? { friend_added_at: paidAt, scheduled_send_at: paidAt }
            : {}),
        })
        .select("id")
        .single();

      if (insErr || !orderRow) {
        console.error("Insert wallet-order error:", insErr);
        return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
      }

      const { data: txRes, error: rpcErr } = await supabaseAdmin.rpc("apply_wallet_tx", {
        p_user_id: userId!,
        p_tx_type: "spend",
        p_amount_idr: -total,
        p_description: `Order ${orderCode} — ${game.name} · ${product.name}`,
        p_related_order_id: orderRow.id,
        p_midtrans_order_id: null,
      });

      if (rpcErr) {
        // Rollback order
        await supabaseAdmin.from("orders").delete().eq("id", orderRow.id);
        const msg = rpcErr.message.includes("Insufficient") ? "Your balance is not enough for this order" : rpcErr.message;
        return NextResponse.json({ error: msg }, { status: 400 });
      }

      // Mark voucher as used — SKIP for VIP voucher (unlimited use)
      if (voucherCode && userId && !isVipOrder) {
        await markVoucherUsed(userId, voucherCode, orderRow.id);
      }

      const newBalance = (txRes as { balance?: number } | null)?.balance ?? null;
      return NextResponse.json({ orderCode, totalIdr: total, voucherDiscount, paid: true, newBalance, isVip: isVipOrder });
    }

    // ═══ BRANCH B: PayPal / Wise (manual confirmation by admin) ═══
    if (paymentMethod === "paypal" || paymentMethod === "wise") {
      // Fetch settings for USD rate + fee (PayPal only). Wise stays in IDR.
      let usdAmount: number | null = null;
      if (paymentMethod === "paypal") {
        const { data: sRows } = await supabaseAdmin.from("settings").select("key,value");
        const s: Record<string, string> = Object.fromEntries(
          (sRows ?? []).map((r: { key: string; value: string }) => [r.key, r.value]),
        );
        const rate = Number(s.usd_rate) || 15500;
        const pct = Number(s.paypal_fee_pct) || 0.05;
        const flat = Number(s.paypal_fee_flat_usd) || 0.3;
        const base = total / rate;
        const fee = base * pct + flat;
        usdAmount = Math.round((base + fee) * 100) / 100;
      }

      // Payment metadata lives on its own column so the Telegram admin bot
      // can keep iterating custom_data (user form fields like user_id /
      // server_id) without "payment_meta: [object Object]" leaking into
      // the notification body.
      const paymentMeta = {
        method: paymentMethod,
        usd_total: usdAmount,
        idr_total: total,
        non_refundable: true,
      };

      const { data: orderRow, error: insErr } = await supabaseAdmin
        .from("orders")
        .insert({
          ...baseOrder,
          payment_method: paymentMethod,
          payment_meta: paymentMeta,
          status: "pending_payment",
        })
        .select("id")
        .single();

      if (insErr || !orderRow) {
        console.error("Insert manual-order error:", insErr);
        return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
      }

      if (voucherCode && userId && !isVipOrder) {
        await markVoucherUsed(userId, voucherCode, orderRow.id);
      }

      return NextResponse.json({
        orderCode,
        totalIdr: total,
        usdTotal: usdAmount,
        voucherDiscount,
        manual: true,
        isVip: isVipOrder,
      });
    }

    // ═══ BRANCH C: Gateway Checkout (DOKU or iPaymu) ═══
    // Which gateway is live is driven by Settings.active_payment_gateway so
    // we can switch without a deploy — flip the row, next order goes through
    // the other acquirer. The paymentMethod field stays "doku" on the wire
    // for backwards compatibility with older clients; the branch below is
    // what actually decides.
    const { data: gwRow } = await supabaseAdmin
      .from("settings")
      .select("value")
      .eq("key", "active_payment_gateway")
      .maybeSingle();
    const activeGateway = ((gwRow?.value || "").trim().toLowerCase() === "ipaymu")
      ? "ipaymu"
      : "doku";

    if (activeGateway === "ipaymu") {
      // ─── iPaymu path (edge → VPS bridge → iPaymu API) ───
      if (!body.ipaymuChannel) {
        return NextResponse.json({ error: "Choose a payment channel first" }, { status: 400 });
      }
      const ipCh = findIpaymuChannel(body.ipaymuChannel);
      if (!ipCh) {
        return NextResponse.json({ error: `Unknown payment channel: ${body.ipaymuChannel}` }, { status: 400 });
      }
      if (!ipCh.enabled) {
        return NextResponse.json(
          { error: `${ipCh.label} is not available right now. Pick another method.` },
          { status: 400 },
        );
      }
      if (!isIpaymuChannelEligible(ipCh, total)) {
        return NextResponse.json(
          { error: `${ipCh.label} requires a minimum of Rp ${ipCh.minAmount!.toLocaleString("id-ID")}` },
          { status: 400 },
        );
      }
      const ipAdminFee = computeIpaymuFee(ipCh, total);
      const ipGross = total + ipAdminFee;

      let ipPaymentUrl: string | null = null;
      let ipSessionId = "";
      try {
        const origin = new URL(req.url).origin;
        const bridge = await bridgeCreatePayment({
          orderCode,
          grossAmount: ipGross,
          itemName: `${game.name} - ${product.name}${qty > 1 ? ` x${qty}` : ""}`,
          customerName: body.customData && typeof body.customData === "object"
            ? ((body.customData as Record<string, unknown>).name as string | undefined)
            : undefined,
          customerEmail: emailValid ? cleanEmail : undefined,
          customerPhone: phoneValid ? cleanPhone : undefined,
          paymentMethod: ipCh.paymentMethod as "qris" | "va" | "cstore",
          paymentChannel: ipCh.paymentChannel,
          returnUrl: `${origin}/order/${orderCode}`,
        });
        ipPaymentUrl = bridge.paymentUrl;
        ipSessionId = bridge.sessionId;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("iPaymu bridge error:", msg);
        return NextResponse.json({ error: `iPaymu: ${msg}` }, { status: 502 });
      }

      // Reuse midtrans_snap_token for the payment URL (same pattern as DOKU
      // path above — keeps the orders schema untouched during the gateway
      // swap). doku_channel column holds the iPaymu channel id so the
      // webhook can look it up; a later migration can rename both.
      const { data: ipOrderRow, error: ipInsErr } = await supabaseAdmin
        .from("orders")
        .insert({
          ...baseOrder,
          total_idr: ipGross,
          admin_fee_idr: ipAdminFee,
          doku_channel: ipCh.id,
          payment_method: "doku",
          midtrans_snap_token: ipPaymentUrl,
          midtrans_transaction_id: ipSessionId || null,
          status: "pending_payment",
        })
        .select("id")
        .single();

      if (ipInsErr) {
        console.error("Insert iPaymu order error:", ipInsErr);
        return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
      }

      if (voucherCode && userId && !isVipOrder) {
        await markVoucherUsed(userId, voucherCode, ipOrderRow.id);
      }

      return NextResponse.json({
        orderCode,
        paymentUrl: ipPaymentUrl,
        totalIdr: ipGross,
        baseIdr: total,
        adminFee: ipAdminFee,
        channel: ipCh.id,
        voucherDiscount,
        isVip: isVipOrder,
      });
    }

    // ─── DOKU path (edge-direct call to DOKU) ───
    // Customer picked a specific channel in the Skyra UI; look it up, add
    // the admin fee to the gross so Hera settles net, and send the
    // channel to DOKU so the hosted checkout opens on it directly.
    if (!body.dokuChannel) {
      return NextResponse.json({ error: "Choose a payment channel first" }, { status: 400 });
    }
    const channel = findChannel(body.dokuChannel);
    if (!channel) {
      return NextResponse.json({ error: `Unknown payment channel: ${body.dokuChannel}` }, { status: 400 });
    }
    // Reject channels we haven't activated in the DOKU merchant dashboard.
    // UI already hides them, but a stale client bundle or a crafted payload
    // would otherwise sneak through and 502 at DOKU — or worse, settle on a
    // channel whose fee we quoted as 1.5% while DOKU charges us Rp 4.000.
    if (!channel.enabled) {
      return NextResponse.json(
        { error: `${channel.label} is not available right now. Pick another method.` },
        { status: 400 },
      );
    }
    if (!isChannelEligible(channel, total)) {
      return NextResponse.json(
        { error: `${channel.label} requires a minimum of Rp ${channel.minAmount!.toLocaleString("id-ID")}` },
        { status: 400 },
      );
    }
    const adminFee = computeChannelFee(channel, total);
    const grossWithFee = total + adminFee;

    let paymentUrl: string | null = null;
    try {
      // Keep itemName ASCII-safe for DOKU's allow-list (em-dash and "×" are
      // rejected upstream; lib/doku.ts sanitizeDokuText also strips, but we
      // emit clean chars so the fallback is a safety net, not a crutch).
      const qtySuffix = qty > 1 ? ` x${qty}` : "";
      const origin = new URL(req.url).origin;
      const checkout = await createCheckoutSession({
        orderCode,
        grossAmount: grossWithFee,
        itemName: `${game.name} - ${product.name}${qtySuffix}`,
        customerPhone: phoneValid ? cleanPhone : undefined,
        customerEmail: emailValid ? cleanEmail : undefined,
        callbackUrl: `${origin}/order/${orderCode}`,
        notificationUrlOverride: `${origin}/api/doku/notification`,
        paymentMethodTypes: [channel.id],
      });
      paymentUrl = checkout.paymentUrl;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("DOKU checkout error:", msg);
      return NextResponse.json({ error: `DOKU: ${msg}` }, { status: 502 });
    }

    // midtrans_snap_token column reused for DOKU payment URL (schema kept stable
    // during the gateway swap; rename to generic payment_url in a later migration).
    const { data: orderRow, error: insertErr } = await supabaseAdmin
      .from("orders")
      .insert({
        ...baseOrder,
        total_idr: grossWithFee,
        admin_fee_idr: adminFee,
        doku_channel: channel.id,
        payment_method: "doku",
        midtrans_snap_token: paymentUrl,
        status: "pending_payment",
      })
      .select("id")
      .single();

    if (insertErr) {
      console.error("Insert order error:", insertErr);
      return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
    }

    // Reserve the voucher now (set used_at) so it can't be picked twice in
    // overlapping checkout sessions. VIP vouchers skip this — unlimited use.
    if (voucherCode && userId && !isVipOrder) {
      await markVoucherUsed(userId, voucherCode, orderRow.id);
    }

    return NextResponse.json({
      orderCode,
      paymentUrl,
      totalIdr: grossWithFee,
      baseIdr: total,
      adminFee,
      channel: channel.id,
      voucherDiscount,
      isVip: isVipOrder,
    });
  } catch (err) {
    console.error("Order create error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

async function markVoucherUsed(userId: string, code: string, orderId: string) {
  await supabaseAdmin
    .from("vouchers_claimed")
    .update({ used_at: new Date().toISOString(), used_order_id: orderId })
    .eq("user_id", userId)
    .eq("voucher_code", code)
    .is("used_at", null);
  // Bump voucher usage count (best-effort; a stat row inconsistency isn't a hard
  // failure — the per-user used_at above already prevents re-use.)
  await supabaseAdmin.rpc("increment_voucher_usage", { p_code: code }).then(
    () => {},
    () => { /* RPC optional; log silent */ }
  );
}
