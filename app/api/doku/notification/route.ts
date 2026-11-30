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
    const { data: order, error: fetchErr } = await supabaseAdmin
      .from("orders")
      .select("id, status, order_code")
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

    const channelLabel = labelForDokuChannel(payload.channel?.id || "");

    // We keep the midtrans_* column names to avoid a schema migration during
    // the gateway swap. They now carry DOKU values — see lib/doku.ts for the
    // mapping. A later migration can rename to generic payment_* if desired.
    const updates: Record<string, unknown> = {
      status: newStatus,
      midtrans_transaction_id: payload.transaction?.original_request_id || null,
      payment_channel: channelLabel,
      midtrans_raw: payload,
    };

    if (newStatus === "paid") {
      updates.paid_at = new Date().toISOString();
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
