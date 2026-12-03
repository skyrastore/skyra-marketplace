"use client";
export const runtime = "edge";

import { useEffect, useState } from "react";
import { getSettings, fmtUSD } from "@/lib/settings";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { supabase, fmtIDR } from "@/lib/supabase";
import {
  Clock, Wallet, Settings, CheckCircle2, XCircle, Hourglass, Ban,
  MessageCircle, Home, ClipboardList, Lightbulb, Zap, Copy, Undo2,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ReviewSubmitForm } from "@/components/review-submit-form";
import { ReviewCard, type ReviewData } from "@/components/review-card";

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";
const ADMIN_WA = "6285183346300";

type Order = {
  id: string;
  order_code: string;
  game_slug: string;
  game_name: string;
  product_name: string;
  phone: string;
  total_idr: number;
  subtotal_idr: number;
  voucher_code: string | null;
  voucher_discount_idr: number;
  status: string;
  supplier: string;
  payment_method: string | null;
  payment_channel: string | null;
  doku_channel: string | null;
  admin_fee_idr: number | null;
  uniplay_order_id: string | null;
  notes: string | null;
  created_at: string;
  paid_at: string | null;
  fulfilled_at: string | null;
  friend_added_at: string | null;
  scheduled_send_at: string | null;
  custom_data: Record<string, unknown> | null;
  payment_meta: {
    method?: string;
    usd_total?: number;
    idr_total?: number;
    non_refundable?: boolean;
  } | null;
};

const STATUS_INFO: Record<string, { label: string; Icon: LucideIcon; color: string; desc: string }> = {
  pending_payment: {
    label: "Awaiting Payment",
    Icon: Clock,
    color: "var(--warn)",
    desc: "Please complete the payment so we can process your order.",
  },
  paid: {
    label: "Payment Received",
    Icon: Wallet,
    color: "#3b82f6",
    desc: "Payment received! The order is being processed automatically…",
  },
  fulfilling: {
    label: "Processing",
    Icon: Settings,
    color: "#8b5cf6",
    desc: "Diamonds / items are being delivered to your account…",
  },
  done: {
    label: "Completed",
    Icon: CheckCircle2,
    color: "var(--success)",
    desc: "Order complete! Check your game account — items have arrived.",
  },
  failed: {
    label: "Failed",
    Icon: XCircle,
    color: "var(--danger)",
    desc: "The order failed to process. Contact the admin for a refund or retry.",
  },
  expired: {
    label: "Expired",
    Icon: Hourglass,
    color: "#9ca3af",
    desc: "Payment window has expired. Please create a new order.",
  },
  cancelled: {
    label: "Cancelled",
    Icon: Ban,
    color: "#9ca3af",
    desc: "Order cancelled.",
  },
  refunded: {
    label: "Refunded",
    Icon: Undo2,
    color: "#3b82f6",
    desc: "Order refunded. If the refund went to your wallet, the balance is already updated; if sent manually, check your WhatsApp for the transfer.",
  },
};

export default function OrderStatusPage() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");
  const { t } = useI18n();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [existingReview, setExistingReview] = useState<ReviewData | null>(null);
  const [reviewChecked, setReviewChecked] = useState(false);
  const [settings, setSettings] = useState<Partial<Record<string, string>>>({});

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  // Fetch & auto-refresh
  useEffect(() => {
    let active = true;
    async function fetchOrder() {
      // Go through /api/orders/lookup so sensitive fields (password in
      // custom_data, midtrans_raw, snap token, payment_meta) stay server-
      // side. The old direct supabase.from("orders") read relied on a
      // public_read_by_code RLS that leaked every order to anon.
      // Passing the user's JWT lets the API return the full phone/email
      // to the order's owner instead of the masked guest view.
      const sessionRes = await supabase.auth.getSession();
      const token = sessionRes.data.session?.access_token;
      const res = await fetch(`/api/orders/lookup/${encodeURIComponent(params.code)}`, {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!active) return;
      if (res.status === 404) {
        setNotFound(true);
      } else if (res.ok) {
        const data = await res.json();
        setOrder(data as Order);
      }
      setLoading(false);
    }
    fetchOrder();

    // Auto-refresh every 5s if not terminal state
    const interval = setInterval(() => {
      if (order && ["done", "failed", "expired", "cancelled", "refunded"].includes(order.status)) {
        clearInterval(interval);
        return;
      }
      fetchOrder();
    }, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.code]);

  // Check if this order already has a review (only after it's done)
  useEffect(() => {
    if (!order || order.status !== "done" || reviewChecked) return;
    (async () => {
      const r = await fetch(`/api/reviews/order/${order.order_code}`).then((x) => x.json());
      if (r.exists) setExistingReview(r);
      setReviewChecked(true);
    })();
  }, [order, reviewChecked]);

  if (loading) {
    return <div style={{ textAlign: "center", padding: 80, color: "var(--text)", display: "flex", justifyContent: "center", alignItems: "center", gap: 10 }}><Clock size={18} /> {t("status.loading")}</div>;
  }

  if (notFound) {
    return (
      <div style={{ textAlign: "center", padding: 80, color: "var(--text)" }}>
        <h2 style={{ fontFamily: "'Fredoka'", marginBottom: 16 }}>{t("status.not_found_title")}</h2>
        <div style={{ fontSize: ".9rem", opacity: .75, marginBottom: 20 }}>
          {t("status.not_found_desc")} <code>{params.code}</code>
        </div>
        <Link href="/" style={{ color: "var(--brand-primary)", fontWeight: 700 }}>{t("nav.back_home")}</Link>
      </div>
    );
  }

  const baseStatus = STATUS_INFO[order!.status] || { label: order!.status, Icon: Clock, color: "#9ca3af", desc: "" };
  const status = {
    ...baseStatus,
    label: t(`status.label.${order!.status}`) !== `status.label.${order!.status}`
      ? t(`status.label.${order!.status}`)
      : baseStatus.label,
    desc: t(`status.desc.${order!.status}`) !== `status.desc.${order!.status}`
      ? t(`status.desc.${order!.status}`)
      : baseStatus.desc,
  };

  return (
    <>
      <SiteNav />

      <div style={{ maxWidth: 680, margin: "20px auto 60px", padding: "0 24px", position: "relative", zIndex: 1 }}>
        {/* Status Hero */}
        <div
          style={{
            padding: 32,
            textAlign: "center",
            background: "#ffffff",
            border: `2px solid ${status.color}50`,
            borderRadius: 20,
            marginBottom: 20,
            color: "var(--text)",
            boxShadow: `0 10px 40px ${status.color}30`,
          }}
        >
          <div style={{ marginBottom: 12, display: "flex", justifyContent: "center", color: status.color }}>
            <div style={{
              width: 96, height: 96, borderRadius: "50%",
              background: `${status.color}15`,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `3px solid ${status.color}30`,
            }}>
              <status.Icon size={48} strokeWidth={2} />
            </div>
          </div>
          <h1
            style={{
              fontFamily: "'Fredoka'",
              fontSize: "1.8rem",
              fontWeight: 700,
              marginBottom: 8,
              color: status.color,
            }}
          >
            {status.label}
          </h1>
          <div style={{ fontSize: ".9rem", opacity: .85, fontWeight: 600, lineHeight: 1.5 }}>
            {status.desc}
          </div>

          {!["done", "failed", "expired", "cancelled", "refunded"].includes(order!.status) && (
            <div style={{ fontSize: ".75rem", opacity: .6, marginTop: 14 }}>
              {t("status.autorefresh")}
            </div>
          )}
        </div>

        {/* Sky-via-gift schedule timeline: shows the buyer where the order
            sits in the add-friend → 72h wait → send flow. Only rendered for
            paid-or-later gift orders; the generic status hero is enough for
            pending_payment and the terminal states handle themselves. */}
        {order!.game_slug === "sky-via-gift" &&
          ["paid", "fulfilling", "done"].includes(order!.status) &&
          (() => {
            const custom = order!.custom_data || {};
            const gifterCode =
              typeof custom.gifter_code === "string" ? custom.gifter_code : null;
            const needsAdminPick = custom.needs_admin_pick === true;
            const preselected = custom.friend_preselected === true;

            let phase: "waiting_admin" | "waiting_friend" | "scheduled" | "sent";
            if (order!.status === "done") phase = "sent";
            else if (needsAdminPick && !gifterCode) phase = "waiting_admin";
            else if (!order!.friend_added_at) phase = "waiting_friend";
            else phase = "scheduled";

            const sched = order!.scheduled_send_at
              ? new Date(order!.scheduled_send_at)
              : null;
            const schedStr = sched
              ? sched.toLocaleString("id-ID", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : null;

            const header =
              phase === "waiting_admin"
                ? "Admin is assigning a gifter"
                : phase === "waiting_friend"
                ? "Add the gifter as a friend in Sky"
                : phase === "scheduled"
                ? preselected
                  ? "Ready for admin to send"
                  : "Estimated delivery"
                : "Delivered";

            const detail =
              phase === "waiting_admin"
                ? "Order is queued — you'll be assigned a gifter within 24 hours."
                : phase === "waiting_friend"
                ? gifterCode
                  ? `Gifter code: ${gifterCode}. Send the friend request first; admin will confirm once it's accepted.`
                  : "Admin will reach out on WhatsApp with the gifter code."
                : phase === "scheduled"
                ? schedStr
                  ? preselected
                    ? "You're already friends — the gift can go out any time; watch for the notification."
                    : `Estimated delivery: ${schedStr} (72 hours after the friend request is accepted).`
                  : "Delivery schedule is being set."
                : "Gift sent — check your Sky inbox.";

            return (
              <div
                style={{
                  padding: 22,
                  background: "#ffffff",
                  border: "1.5px solid rgba(37,99,235,.25)",
                  borderRadius: 16,
                  color: "var(--text)",
                  boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                  marginBottom: 20,
                }}
              >
                <h3
                  style={{
                    fontFamily: "'Fredoka'",
                    fontWeight: 600,
                    fontSize: "1rem",
                    marginBottom: 6,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Hourglass size={16} color="var(--brand-primary)" /> {header}
                </h3>
                <div style={{ fontSize: ".85rem", lineHeight: 1.55, color: "var(--text-2)" }}>
                  {detail}
                </div>
              </div>
            );
          })()}

        {/* Order Detail */}
        <div
          style={{
            padding: 22,
            background: "#ffffff",
            border: "1px solid #e2e8ff",
            borderRadius: 16,
            color: "var(--text)",
            boxShadow: "0 10px 30px rgba(15,23,42,.18)",
            marginBottom: 20,
          }}
        >
          <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1rem", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
            <ClipboardList size={16} /> {t("status.detail")}
          </h3>
          {[
            [t("status.code"), order!.order_code],
            [t("detail.game"), order!.game_name],
            [t("detail.package"), order!.product_name],
            [t("status.wa_number"), order!.phone],
            ...(order!.voucher_code ? [[t("detail.voucher_label"), order!.voucher_code]] : []),
            ...(order!.doku_channel ? [[t("status.method"), order!.doku_channel.replace(/_/g, " ")]] : order!.payment_channel ? [[t("status.method"), order!.payment_channel.toUpperCase()]] : []),
            ...(order!.uniplay_order_id ? [["Reference ID", order!.uniplay_order_id]] : []),
            [t("detail.price"), fmtIDR(order!.subtotal_idr)],
            ...(order!.voucher_discount_idr ? [[t("status.diskon"), `-${fmtIDR(order!.voucher_discount_idr)}`]] : []),
            ...(order!.admin_fee_idr && order!.admin_fee_idr > 0 ? [["Admin fee", `+${fmtIDR(order!.admin_fee_idr)}`]] : []),
          ].map(([k, v]) => (
            <div
              key={k}
              style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: ".85rem", fontWeight: 600, color: "var(--text-2)", borderBottom: "1px dashed #e2e8ff" }}
            >
              <span>{k}</span>
              <span style={{ color: "var(--text)", fontWeight: 700, textAlign: "right" }}>{v}</span>
            </div>
          ))}
          <div
            style={{
              marginTop: 10,
              paddingTop: 14,
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 800,
              fontSize: "1.05rem",
            }}
          >
            <span>{t("detail.total")}</span>
            <span style={{ color: "var(--brand-primary)", fontSize: "1.2rem" }}>{fmtIDR(order!.total_idr)}</span>
          </div>
        </div>

        {/* Token PLN result card — only when PLN order is done and we captured
            a token from UniPlay's confirm response. 20-digit code is useless
            without a copy button, so it's front-and-center with one. */}
        {order!.status === "done" && order!.custom_data && typeof (order!.custom_data as { pln_token?: string }).pln_token === "string" && (
          <div
            style={{
              marginBottom: 14,
              padding: "20px 22px",
              borderRadius: 14,
              background: "linear-gradient(135deg,#fef3c7,#fde68a)",
              border: "1.5px solid var(--warn)",
              boxShadow: "0 8px 24px rgba(245,158,11,.25)",
            }}
          >
            <div style={{ fontSize: ".72rem", fontWeight: 800, color: "#78350f", letterSpacing: ".08em", marginBottom: 6 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Zap size={14} /> YOUR PLN TOKEN</span>
            </div>
            {typeof (order!.custom_data as { pln_customer_name?: string }).pln_customer_name === "string" && (
              <div style={{ fontSize: ".82rem", color: "#78350f", fontWeight: 600, marginBottom: 10 }}>
                For: {(order!.custom_data as { pln_customer_name: string }).pln_customer_name}
              </div>
            )}
            <div
              style={{
                padding: "14px 16px",
                borderRadius: 10,
                background: "#fff",
                border: "1px dashed var(--warn)",
                fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                fontSize: "1.15rem",
                fontWeight: 800,
                letterSpacing: ".08em",
                color: "#78350f",
                wordBreak: "break-all",
                textAlign: "center",
                marginBottom: 10,
              }}
            >
              {(order!.custom_data as { pln_token: string }).pln_token}
            </div>
            <button
              onClick={() => {
                const token = (order!.custom_data as { pln_token: string }).pln_token;
                navigator.clipboard.writeText(token).then(
                  () => toast.success("PLN token copied to clipboard"),
                  () => toast.error("Copy failed — please select manually"),
                );
              }}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                border: 0,
                background: "#78350f",
                color: "#fef3c7",
                fontFamily: "inherit",
                fontWeight: 800,
                fontSize: ".86rem",
                letterSpacing: ".02em",
                cursor: "pointer",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Copy size={14} /> Copy token</span>
            </button>
            <div style={{ fontSize: ".72rem", color: "#92400e", marginTop: 10, fontWeight: 600, lineHeight: 1.4 }}>
              <span style={{ display: "inline-flex", alignItems: "flex-start", gap: 6 }}><Lightbulb size={13} style={{ marginTop: 1, flexShrink: 0 }} /> Enter the token on your prepaid meter. Save this token as proof too, we can&apos;t regenerate it.</span>
            </div>
          </div>
        )}

        {/* Review (only when done) */}
        {order!.status === "done" && (
          <div style={{ marginBottom: 14 }}>
            {existingReview ? (
              <>
                <div style={{ fontSize: ".78rem", color: "var(--text-dim)", fontWeight: 700, marginBottom: 8, letterSpacing: ".04em" }}>
                  YOUR REVIEW
                </div>
                <ReviewCard review={existingReview} />
              </>
            ) : reviewChecked ? (
              <ReviewSubmitForm orderCode={order!.order_code} onSubmitted={() => setReviewChecked(false)} />
            ) : null}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "grid", gap: 10 }}>
          {/* PayPal / Wise manual payment instructions. Shown while the
              order waits on an admin confirming the transfer. */}
          {order!.status === "pending_payment" && (order!.payment_method === "paypal" || order!.payment_method === "wise") && (() => {
            const meta = order!.payment_meta;
            const isPayPal = order!.payment_method === "paypal";
            const usdTotal = meta?.usd_total ?? 0;
            const paypalEmail = settings.paypal_email || "";
            const wiseName = settings.wise_name || "";
            const wiseBank = settings.wise_bank || "";
            const wiseAccount = settings.wise_account || "";
            const copy = (text: string, label: string) => () => {
              navigator.clipboard.writeText(text).then(
                () => toast.success(`${label} copied`),
                () => toast.error("Copy failed — select manually"),
              );
            };
            return (
              <div
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: "#fff",
                  border: "1.5px solid #fde68a",
                  boxShadow: "0 8px 24px rgba(245,158,11,.15)",
                }}
              >
                <div style={{ fontSize: ".72rem", fontWeight: 800, color: "#78350f", letterSpacing: ".08em", marginBottom: 10 }}>
                  💳 {isPayPal ? "PAYPAL PAYMENT" : "WISE / BANK TRANSFER"}
                </div>
                <div style={{ fontSize: ".84rem", color: "var(--text-2)", fontWeight: 500, lineHeight: 1.6, marginBottom: 12 }}>
                  Transfer the exact amount below. Reply to the admin on WhatsApp with your receipt. We verify within 15 minutes.
                </div>

                {isPayPal ? (
                  <>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>PAYPAL EMAIL</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: ".92rem", fontWeight: 700, color: "#1e293b", wordBreak: "break-all" }}>
                          {paypalEmail || <span style={{ color: "#dc2626" }}>Not configured — contact admin</span>}
                        </div>
                      </div>
                      {paypalEmail && (
                        <button onClick={copy(paypalEmail, "Email")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer", flexShrink: 0 }}>Copy</button>
                      )}
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>AMOUNT (incl. 5% + $0.30 fee)</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "1.15rem", fontWeight: 900, color: "#1a52b8" }}>
                          {fmtUSD(usdTotal)}
                        </div>
                      </div>
                      <button onClick={copy(usdTotal.toFixed(2), "Amount")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer", flexShrink: 0 }}>Copy</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8 }}>
                      <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>BANK</div>
                      <div style={{ fontSize: ".9rem", fontWeight: 700, color: "#1e293b" }}>{wiseBank || "Not configured"}</div>
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8 }}>
                      <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>ACCOUNT NAME</div>
                      <div style={{ fontSize: ".9rem", fontWeight: 700, color: "#1e293b" }}>{wiseName || "Not configured"}</div>
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>ACCOUNT NUMBER</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "1rem", fontWeight: 900, color: "#1a52b8", letterSpacing: ".04em" }}>
                          {wiseAccount || "Not configured"}
                        </div>
                      </div>
                      {wiseAccount && (
                        <button onClick={copy(wiseAccount, "Account")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer", flexShrink: 0 }}>Copy</button>
                      )}
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>AMOUNT</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "1.15rem", fontWeight: 900, color: "#1a52b8" }}>
                          {fmtIDR(order!.total_idr)}
                        </div>
                      </div>
                      <button onClick={copy(String(order!.total_idr), "Amount")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer", flexShrink: 0 }}>Copy</button>
                    </div>
                  </>
                )}

                <div style={{ marginTop: 14, padding: "10px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, fontSize: ".72rem", color: "#991b1b", fontWeight: 600, lineHeight: 1.5 }}>
                  ⚠ International orders are <b>non-refundable</b>. Double-check the amount before you transfer.
                </div>

                <a
                  href={`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(`Hi admin, I just transferred for order ${order!.order_code} (${isPayPal ? "PayPal $" + usdTotal.toFixed(2) : "Wise " + fmtIDR(order!.total_idr)}). Receipt attached.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    marginTop: 12,
                    display: "block",
                    padding: "12px 16px",
                    borderRadius: 10,
                    background: "linear-gradient(135deg,#25D366,#128C7E)",
                    color: "#fff",
                    textAlign: "center",
                    fontFamily: "'Fredoka'",
                    fontWeight: 600,
                    fontSize: ".92rem",
                    textDecoration: "none",
                    boxShadow: "0 4px 14px rgba(37,211,102,.4)",
                  }}
                >
                  I&apos;ve transferred — send receipt to admin
                </a>
              </div>
            );
          })()}

          {order!.status === "pending_payment" && order!.payment_method !== "paypal" && order!.payment_method !== "wise" && (
            <div
              style={{
                padding: "14px 18px",
                borderRadius: 12,
                background: "rgba(255,255,255,.95)",
                border: "1.5px solid rgba(123,195,255,.5)",
                color: "#1e40af",
                boxShadow: "0 4px 14px rgba(15,23,42,.1)",
                fontSize: ".85rem",
                fontWeight: 600,
                textAlign: "center",
                lineHeight: 1.5,
              }}
            >
              <Lightbulb size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }} />
              {t("status.retry_tip")}
            </div>
          )}

          {order!.status === "failed" && (
            <a
              href={`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(`Hi admin, my order ${order!.order_code} failed. I need help 🙏`)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: 14,
                borderRadius: 12,
                background: "linear-gradient(135deg,#25D366,#128C7E)",
                color: "#fff",
                textAlign: "center",
                fontFamily: "'Fredoka'",
                fontWeight: 600,
                textDecoration: "none",
                fontSize: ".95rem",
                boxShadow: "0 6px 20px rgba(37,211,102,.4)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <MessageCircle size={16} /> {t("status.contact_admin")}
              </span>
            </a>
          )}

          <Link
            href="/"
            style={{
              padding: 14,
              borderRadius: 12,
              background: "#f8fafc",
              border: "1px solid #e2e8ff",
              color: "var(--text)",
              textAlign: "center",
              fontFamily: "'Fredoka'",
              fontWeight: 600,
              textDecoration: "none",
              fontSize: ".95rem",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Home size={16} /> {t("status.back_home")}
            </span>
          </Link>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
