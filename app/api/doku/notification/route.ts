// ═══════════════════════════════════════════════════════════
// POST /api/doku/notification
// DOKU webhook endpoint (both game orders & wallet topups)
// - Verify signature (HMAC-SHA256 with DOKU_SECRET_KEY)
// - Map DOKU transaction.status → our order status
// - Branch: WLT- prefix = wallet topup, else = game order
//
// Setup URL di DOKU Dashboard → Settings → Notification URL, atau per-request
// via additional_info.override_notification_url (dipake oleh createCheckoutSession).
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { verifyNotificationSignature, mapDokuStatus, labelForDokuChannel } from "@/lib/doku";
import { channelFromDokuId, computeChannelFee } from "@/lib/doku-channels";

export const runtime = "edge";

// Must match the public path DOKU POSTs to — signature verification uses this
// as Request-Target. Change both sides if the route ever moves.
const WEBHOOK_PATH = "/api/doku/notification";

type DokuNotification = {
  service?: { id?: string };
  acquirer?: { id?: string; name?: string };
  channel?: { id?: string };
  transaction?: { status?: string; original_request_id?: string; date?: string };
  order?: { invoice_number?: string; amount?: number };
  additional_info?: Record<string, unknown>;
};

export async function POST(req: Request) {
  try {
    const bodyStr = await req.text();
    const payload = JSON.parse(bodyStr) as DokuNotification;

    const clientIdHeader = req.headers.get("Client-Id") || "";
    const requestIdHeader = req.headers.get("Request-Id") || "";
    const timestampHeader = req.headers.get("Request-Timestamp") || "";
    const signatureHeader = req.headers.get("Signature") || "";

    const valid = await verifyNotificationSignature({
      bodyStr,
      clientIdHeader,
      requestIdHeader,
      timestampHeader,
      signatureHeader,
      webhookPath: WEBHOOK_PATH,
    });

    if (!valid) {
      console.warn("Invalid DOKU signature for order:", payload.order?.invoice_number);
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    const newStatus = mapDokuStatus(payload.transaction?.status || "");
    if (!newStatus) {
      return NextResponse.json({ ok: true, info: "unmapped status" });
    }

    const invoiceNumber = payload.order?.invoice_number;
    if (!invoiceNumber) {
      return NextResponse.json({ error: "Missing order.invoice_number" }, { status: 400 });
    }

    // Wallet topup branch — invoice_number prefixed with WLT-
    if (invoiceNumber.startsWith("WLT-")) {
      return handleWalletTopup(invoiceNumber, newStatus, payload);
    }

    // ─── Fetch current order ───
    // custom_data + game_slug let us backfill friend_added_at / scheduled_send_at
    // the moment a sky-via-gift order flips to paid — but only for buyers who
    // used the "sudah berteman dgn X" preselect path (they skip the 72h wait).
    // subtotal_idr + doku_channel + admin_fee_idr feed the fee-drift recompute
    // below so the row we write always reflects the channel DOKU settled on.
    const { data: order, error: fetchErr } = await supabaseAdmin
      .from("orders")
      .select("id, status, order_code, game_slug, custom_data, subtotal_idr, doku_channel, admin_fee_idr, voucher_discount_idr")
      .eq("order_code", invoiceNumber)
      .single();

    if (fetchErr || !order) {
      console.warn("Order not found for DOKU notification:", invoiceNumber);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // ─── Idempotency ───
    if (["done", "fulfilling"].includes(order.status) && newStatus === "paid") {
      return NextResponse.json({ ok: true, info: "already fulfilled" });
    }

    const actualDokuId = payload.channel?.id || "";
    const channelLabel = labelForDokuChannel(actualDokuId);

    // ─── Channel-drift recompute ───
    // DOKU's hosted checkout page lets the buyer swap payment methods even
    // after they picked one in our UI. If they do, the fee we originally
    // quoted stops matching what DOKU charges us on settlement. Recompute
    // admin_fee_idr from the channel DOKU actually used so laba in the
    // sheet is accurate and we don't eat a silent loss.
    const actualChannel = channelFromDokuId(actualDokuId);
    let recomputedFee: number | null = null;
    let recomputedChannelId: string | null = null;
    if (actualChannel && typeof order.subtotal_idr === "number") {
      const baseIdr = Math.max(0, Number(order.subtotal_idr) - Number(order.voucher_discount_idr || 0));
      recomputedFee = computeChannelFee(actualChannel, baseIdr);
      recomputedChannelId = actualChannel.id;
    }

    // We keep the midtrans_* column names to avoid a schema migration during
    // the gateway swap. They now carry DOKU values — see lib/doku.ts for the
    // mapping. A later migration can rename to generic payment_* if desired.
    const updates: Record<string, unknown> = {
      status: newStatus,
      midtrans_transaction_id: payload.transaction?.original_request_id || null,
      payment_channel: channelLabel,
      midtrans_raw: payload,
    };

    if (recomputedChannelId && recomputedFee !== null) {
      // Only overwrite when the channel actually changed, or the quoted
      // fee differs. Skipping no-op updates keeps the audit cleaner.
      const changedChannel = order.doku_channel !== recomputedChannelId;
      const changedFee = Number(order.admin_fee_idr || 0) !== recomputedFee;
      if (changedChannel || changedFee) {
        updates.doku_channel = recomputedChannelId;
        updates.admin_fee_idr = recomputedFee;
        if (changedChannel) {
          // Leave a breadcrumb in custom_data so the paper trail survives
          // even when the console log rotates. VPS fulfilment bot can
          // surface this on the Telegram notification by reading
          // custom_data.__fee_drift when present.
          const prev = (order.custom_data as Record<string, unknown>) || {};
          updates.custom_data = {
            ...prev,
            __fee_drift: {
              quoted_channel: order.doku_channel,
              quoted_fee_idr: Number(order.admin_fee_idr || 0),
              actual_channel: recomputedChannelId,
              actual_fee_idr: recomputedFee,
              detected_at: new Date().toISOString(),
            },
          };
          console.warn(
            `DOKU channel drift on ${order.order_code}: ` +
              `quoted=${order.doku_channel} (fee ${order.admin_fee_idr}) → ` +
              `actual=${recomputedChannelId} (fee ${recomputedFee})`
          );
        }
      }
    } else if (actualDokuId && !actualChannel) {
      // DOKU reported a channel we don't have in DOKU_CHANNELS (CC, OTC,
      // PayLater — none are exposed in Skyra UI, but the hosted page might
      // still show them if a prior merchant config enabled them). Log it so
      // the pricing table can grow; don't clobber the admin_fee we quoted.
      console.warn(
        `DOKU returned unmapped channel '${actualDokuId}' for ${order.order_code} ` +
          `— keeping quoted admin_fee=${order.admin_fee_idr}`
      );
    }

    if (newStatus === "paid") {
      const paidAt = new Date().toISOString();
      updates.paid_at = paidAt;

      // Sky-via-gift "sudah berteman" fast path: no 72h wait.
      // friend_added_at = scheduled_send_at = paid_at so the status page shows
      // "estimasi kirim: <now>" instead of "menunggu add friend".
      const custom = order.custom_data as Record<string, unknown> | null;
      if (
        order.game_slug === "sky-via-gift" &&
        custom?.friend_preselected === true
      ) {
        updates.friend_added_at = paidAt;
        updates.scheduled_send_at = paidAt;
      }
    }

    const { error: updateErr } = await supabaseAdmin
      .from("orders")
      .update(updates)
      .eq("id", order.id);

    if (updateErr) {
      console.error("Order update error:", updateErr);
      return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, orderCode: order.order_code, newStatus });
  } catch (err) {
    console.error("DOKU notification error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// ─── Wallet topup handler ───
// payload.order.invoice_number = 'WLT-<nonce>-<ts>' (reuses wallet_topups.midtrans_order_id column)
async function handleWalletTopup(
  invoiceNumber: string,
  newStatus: string,
  payload: DokuNotification
) {
  const { data: topup, error: fetchErr } = await supabaseAdmin
    .from("wallet_topups")
    .select("midtrans_order_id, user_id, amount_idr, status")
    .eq("midtrans_order_id", invoiceNumber)
    .maybeSingle();

  if (fetchErr || !topup) {
    // Ack so DOKU stops retrying this orphan. Row predates wallet_topups or was wiped.
    console.warn("Wallet topup not found (acked to stop retry):", invoiceNumber);
    return NextResponse.json({ ok: true, info: "topup row not found — acked" });
  }

  if (topup.status === "paid") {
    return NextResponse.json({ ok: true, info: "topup already applied" });
  }

  const channelLabel = labelForDokuChannel(payload.channel?.id || "");

  if (newStatus === "paid") {
    const { error: rpcErr } = await supabaseAdmin.rpc("apply_wallet_tx", {
      p_user_id: topup.user_id,
      p_tx_type: "topup",
      p_amount_idr: topup.amount_idr,
      p_description: `Topup via ${channelLabel}`,
      p_midtrans_order_id: invoiceNumber,
    });
    if (rpcErr) {
      console.error("apply_wallet_tx failed:", rpcErr);
      return NextResponse.json({ error: "Credit failed" }, { status: 500 });
    }

    await supabaseAdmin
      .from("wallet_topups")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("midtrans_order_id", invoiceNumber);

    return NextResponse.json({ ok: true, topup: invoiceNumber, credited: topup.amount_idr });
  }

  if (["failed", "expired", "cancelled"].includes(newStatus)) {
    await supabaseAdmin
      .from("wallet_topups")
      .update({ status: newStatus === "failed" ? "failed" : newStatus })
      .eq("midtrans_order_id", invoiceNumber);
  }

  return NextResponse.json({ ok: true, topup: invoiceNumber, status: newStatus });
}

// GET buat testing — confirm endpoint reachable
export async function GET() {
  return NextResponse.json({
    status: "ok",
    endpoint: "DOKU notification webhook",
    note: "DOKU POSTs here with payment notifications",
  });
}
