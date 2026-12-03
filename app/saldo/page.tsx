"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, Clock, RefreshCw, Copy } from "lucide-react";
import { getSettings, computePayPalAmount, fmtUSD } from "@/lib/settings";
import { DOKU_CHANNELS, computeChannelFee, isChannelEligible } from "@/lib/doku-channels";
import { ENABLE_INTERNATIONAL_PAYMENTS, ENABLE_WALLET_TOPUP } from "@/lib/feature-flags";

export const runtime = "edge";

type Tx = {
  id: string;
  tx_type: "topup" | "spend" | "refund" | "admin_add" | "admin_sub" | "bonus";
  amount_idr: number;
  balance_after: number;
  description: string | null;
  created_at: string;
};

const TOPUP_OPTIONS = [10_000, 25_000, 50_000, 100_000, 200_000, 500_000];
const CUSTOM_MIN = 10_000;
const CUSTOM_MAX = 10_000_000;

export default function SaldoPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [topupLoading, setTopupLoading] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [customAmt, setCustomAmt] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"doku" | "paypal" | "wise">("doku");
  const [dokuChannel, setDokuChannel] = useState<string>("QRIS");
  const [settings, setSettings] = useState<Partial<Record<string, string>>>({});
  const [manualOrder, setManualOrder] = useState<{ invoiceId: string; method: "paypal" | "wise"; idr: number; usd: number | null } | null>(null);

  useEffect(() => { getSettings().then(setSettings); }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?next=/saldo");
  }, [authLoading, user, router]);

  const fetchWallet = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch("/api/wallet", {
      headers: { Authorization: `Bearer ${session?.access_token ?? ""}` },
    });
    const data = await res.json();
    setBalance(data.balance_idr ?? 0);
    setHistory(data.history ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchWallet(); }, [fetchWallet]);

  const startTopup = async (amount: number) => {
    setTopupLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch("/api/wallet/topup", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}` },
      body: JSON.stringify({ amount, paymentMethod, dokuChannel: paymentMethod === "doku" ? dokuChannel : undefined }),
    });
    const data = await res.json();
    setTopupLoading(false);
    if (!res.ok) {
      toast.error("Failed to start top-up", { description: data.error || "Please try again in a moment." });
      return;
    }

    // Manual (PayPal / Wise): swap the sheet contents for inline transfer
    // instructions. The modal stays open so the customer has the payment
    // info one tap away.
    if (data.manual) {
      setManualOrder({
        invoiceId: data.order_id as string,
        method: paymentMethod as "paypal" | "wise",
        idr: amount,
        usd: data.usdTotal ?? null,
      });
      return;
    }

    if (!data.paymentUrl) {
      toast.error("Failed to start top-up", { description: data.error || "Please try again in a moment." });
      return;
    }
    setSheetOpen(false);
    // DOKU Checkout → full-page redirect. callback_url (set server-side)
    // sends the user back to /saldo after payment; the webhook credits
    // the wallet before that redirect completes in practice.
    window.location.href = data.paymentUrl;
  };

  const resetTopupSheet = () => {
    setManualOrder(null);
    setPaymentMethod("doku");
    setCustomAmt("");
    setSheetOpen(false);
  };

  const copy = (text: string, label: string) => () => {
    navigator.clipboard.writeText(text).then(
      () => toast.success(`${label} copied`),
      () => toast.error("Copy failed — select manually"),
    );
  };

  if (authLoading || !user) return null;

  return (
    <>
      <SiteNav />
      <main style={{ minHeight: "calc(100dvh - 62px)", padding: "28px 16px 80px", background: "#f8fafc" }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,var(--success),#059669)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 20px rgba(16,185,129,.3)" }}>
              <Wallet size={22} />
            </div>
            <h1 style={{ fontFamily: "'Fredoka'", fontSize: "1.6rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>Skyra Wallet</h1>
          </div>
          <p style={{ fontSize: ".88rem", color: "var(--text-dim)", marginBottom: 22, fontWeight: 500 }}>
            Top up once, then skip the payment step on every checkout.
          </p>

          {/* Balance card */}
          <div
            style={{
              background: "linear-gradient(135deg,#1a52b8,#2970ff)",
              color: "#fff",
              borderRadius: 18,
              padding: "26px 22px",
              marginBottom: 16,
              boxShadow: "0 15px 40px rgba(26,82,184,.3)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,.08)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, position: "relative" }}>
              <div style={{ fontSize: ".78rem", opacity: .85, fontWeight: 600, letterSpacing: ".5px" }}>AVAILABLE BALANCE</div>
              <button
                onClick={fetchWallet}
                aria-label="Refresh"
                style={{ background: "rgba(255,255,255,.15)", border: 0, borderRadius: 8, padding: 7, color: "#fff", cursor: "pointer", display: "flex" }}
              >
                <RefreshCw size={14} />
              </button>
            </div>
            <div style={{ fontFamily: "'Fredoka'", fontSize: "2.2rem", fontWeight: 700, lineHeight: 1, marginBottom: 20, position: "relative" }}>
              Rp {balance.toLocaleString("id-ID")}
            </div>
            {ENABLE_WALLET_TOPUP ? (
              <button
                onClick={() => setSheetOpen(true)}
                style={{
                  background: "#fff",
                  color: "#1a52b8",
                  border: 0,
                  padding: "11px 20px",
                  borderRadius: 10,
                  fontFamily: "inherit",
                  fontSize: ".9rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  position: "relative",
                }}
              >
                <Plus size={16} /> Top Up Balance
              </button>
            ) : (
              <div style={{ background: "rgba(255,255,255,.12)", color: "#fff", padding: "11px 16px", borderRadius: 10, fontSize: ".82rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 8, position: "relative" }}>
                <Clock size={14} /> Top-up temporarily unavailable
              </div>
            )}
          </div>

          {/* History */}
          <div style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
            <h2 style={{ fontFamily: "'Fredoka'", fontSize: "1.05rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>Transaction history</h2>
            <span style={{ fontSize: ".72rem", color: "var(--text-mute)", fontWeight: 600 }}>({history.length} transactions)</span>
          </div>

          {loading ? (
            <EmptyState text="Loading history…" />
          ) : history.length === 0 ? (
            <EmptyState text="No transactions yet. Make your first top-up!" />
          ) : (
            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e2e8ff", overflow: "hidden" }}>
              {history.map((tx, i) => (
                <TxRow key={tx.id} tx={tx} isLast={i === history.length - 1} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Topup modal — centered on all viewports */}
      {sheetOpen && (
        <div
          onClick={resetTopupSheet}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,.65)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            backdropFilter: "blur(6px)",
            animation: "fadeIn .2s ease",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 20,
              padding: "22px 22px 24px",
              width: "100%",
              maxWidth: 440,
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 60px rgba(0,0,0,.35)",
              animation: "popIn .25s cubic-bezier(.2,0,0,1)",
            }}
          >
            {/* ═══ INSTRUCTIONS VIEW — swapped in once manual topup is created ═══ */}
            {manualOrder ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <h3 style={{ fontFamily: "'Fredoka'", fontSize: "1.2rem", fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>
                      {manualOrder.method === "paypal" ? "PayPal payment" : "Wise / bank transfer"}
                    </h3>
                    <p style={{ fontSize: ".78rem", color: "var(--text-dim)", fontWeight: 500, margin: 0 }}>
                      Transfer the exact amount below and WhatsApp the receipt to admin. Balance credits within 15 minutes of confirmation.
                    </p>
                  </div>
                  <button onClick={resetTopupSheet} aria-label="Close" style={{ background: "#f1f5f9", border: 0, width: 32, height: 32, borderRadius: 8, color: "#475569", cursor: "pointer", fontSize: "1.1rem", lineHeight: 1 }}>×</button>
                </div>
                {manualOrder.method === "paypal" ? (
                  <>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>PAYPAL EMAIL</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: ".92rem", fontWeight: 700, color: "#1e293b", wordBreak: "break-all" }}>
                          {settings.paypal_email || <span style={{ color: "#dc2626" }}>Not configured</span>}
                        </div>
                      </div>
                      {settings.paypal_email && (
                        <button onClick={copy(settings.paypal_email, "Email")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer" }}>Copy</button>
                      )}
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>AMOUNT (incl. 5% + $0.30 fee)</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "1.15rem", fontWeight: 900, color: "#1a52b8" }}>
                          {manualOrder.usd !== null ? fmtUSD(manualOrder.usd) : "—"}
                        </div>
                      </div>
                      {manualOrder.usd !== null && (
                        <button onClick={copy(manualOrder.usd.toFixed(2), "Amount")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer" }}>Copy</button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8 }}>
                      <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>BANK</div>
                      <div style={{ fontSize: ".9rem", fontWeight: 700, color: "#1e293b" }}>{settings.wise_bank || "Not configured"}</div>
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8 }}>
                      <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>ACCOUNT NAME</div>
                      <div style={{ fontSize: ".9rem", fontWeight: 700, color: "#1e293b" }}>{settings.wise_name || "Not configured"}</div>
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>ACCOUNT NUMBER</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "1rem", fontWeight: 900, color: "#1a52b8", letterSpacing: ".04em" }}>{settings.wise_account || "Not configured"}</div>
                      </div>
                      {settings.wise_account && (
                        <button onClick={copy(settings.wise_account, "Account")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer" }}>Copy</button>
                      )}
                    </div>
                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px dashed var(--warn)", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div>
                        <div style={{ fontSize: ".66rem", fontWeight: 700, color: "#92400e", letterSpacing: ".08em" }}>AMOUNT</div>
                        <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "1.15rem", fontWeight: 900, color: "#1a52b8" }}>Rp {manualOrder.idr.toLocaleString("id-ID")}</div>
                      </div>
                      <button onClick={copy(String(manualOrder.idr), "Amount")} style={{ padding: "6px 10px", border: 0, borderRadius: 7, background: "#92400e", color: "#fef3c7", fontFamily: "inherit", fontWeight: 700, fontSize: ".72rem", cursor: "pointer" }}>Copy</button>
                    </div>
                  </>
                )}
                <div style={{ marginTop: 12, padding: "10px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, fontSize: ".72rem", color: "#991b1b", fontWeight: 600, lineHeight: 1.5 }}>
                  ⚠ International top-ups are <b>non-refundable</b>. Double-check the amount before you transfer.
                </div>
                <a
                  href={`https://wa.me/6285183346300?text=${encodeURIComponent(`Hi admin, I just transferred Rp ${manualOrder.idr.toLocaleString("id-ID")}${manualOrder.method === "paypal" && manualOrder.usd ? ` (PayPal $${manualOrder.usd.toFixed(2)})` : ""} to top up my Skyra wallet. Invoice ${manualOrder.invoiceId}. Receipt attached.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ marginTop: 12, display: "block", padding: "12px 16px", borderRadius: 10, background: "linear-gradient(135deg,#25D366,#128C7E)", color: "#fff", textAlign: "center", fontFamily: "'Fredoka'", fontWeight: 600, fontSize: ".92rem", textDecoration: "none", boxShadow: "0 4px 14px rgba(37,211,102,.4)" }}
                >
                  I&apos;ve transferred — send receipt to admin
                </a>
              </>
            ) : (
              <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div>
                <h3 style={{ fontFamily: "'Fredoka'", fontSize: "1.2rem", fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Choose top-up amount</h3>
                <p style={{ fontSize: ".78rem", color: "var(--text-dim)", fontWeight: 500, margin: 0 }}>
                  {paymentMethod === "doku" ? "QRIS or Bank Transfer (VA). Balance credits automatically." : "Transfer manually. Admin confirms within 15 minutes."}
                </p>
              </div>
              <button
                onClick={resetTopupSheet}
                aria-label="Close"
                style={{ background: "#f1f5f9", border: 0, width: 32, height: 32, borderRadius: 8, color: "#475569", cursor: "pointer", fontSize: "1.1rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {/* Payment method tabs — Local (DOKU) / International (PayPal | Wise).
                International tabs gated behind ENABLE_INTERNATIONAL_PAYMENTS. */}
            <div style={{ marginBottom: 14, padding: 4, background: "#f1f5f9", borderRadius: 10, display: "grid", gridTemplateColumns: ENABLE_INTERNATIONAL_PAYMENTS ? "1fr 1fr 1fr" : "1fr", gap: 4 }}>
              {(ENABLE_INTERNATIONAL_PAYMENTS
                ? ([["doku", "Local"], ["paypal", "PayPal"], ["wise", "Wise"]] as const)
                : ([["doku", "Local"]] as const)
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  style={{
                    padding: "9px 6px",
                    borderRadius: 8,
                    border: 0,
                    background: paymentMethod === id ? "#fff" : "transparent",
                    color: paymentMethod === id ? "#1a52b8" : "#475569",
                    fontFamily: "inherit",
                    fontSize: ".78rem",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: paymentMethod === id ? "0 2px 6px rgba(15,23,42,.08)" : "none",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {/* DOKU channel grid — shown only on Local tab. Picking a channel
                drives the per-amount fee delta on the buttons below. */}
            {paymentMethod === "doku" && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: ".7rem", color: "#475569", fontWeight: 700, marginBottom: 6, letterSpacing: ".05em" }}>CHOOSE CHANNEL</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                  {DOKU_CHANNELS.map((c) => {
                    // Channel grid in top-up is always eligible visually (amount
                    // buttons enforce min on pick). Still grey the icon so
                    // customers know VA won't fire on tiny amounts.
                    const active = dokuChannel === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setDokuChannel(c.id)}
                        style={{
                          padding: "10px 6px",
                          borderRadius: 10,
                          border: active ? "2px solid #1a52b8" : "1.5px solid #e2e8ff",
                          background: active ? "#eff6ff" : "#fff",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 3,
                          fontFamily: "inherit",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.icon} alt={c.label} style={{ height: 18, maxWidth: "80%", objectFit: "contain" }} />
                        <span style={{ fontSize: ".64rem", fontWeight: 700, color: "#1e293b", textAlign: "center", lineHeight: 1.1 }}>{c.label}</span>
                        <span style={{ fontSize: ".58rem", fontWeight: 700, color: "#1a52b8" }}>
                          {c.feeType === "flat" ? `+Rp ${c.feeValue.toLocaleString("id-ID")}` : `+${(c.feeValue * 100).toFixed(1)}%`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {TOPUP_OPTIONS.map((amt) => {
                const pp = paymentMethod === "paypal" ? computePayPalAmount(amt, settings) : null;
                const dokuCh = paymentMethod === "doku" ? DOKU_CHANNELS.find((c) => c.id === dokuChannel) : null;
                const dokuEligible = dokuCh ? isChannelEligible(dokuCh, amt) : true;
                const dokuTotal = dokuCh && dokuEligible ? amt + computeChannelFee(dokuCh, amt) : null;
                return (
                  <button
                    key={amt}
                    onClick={() => startTopup(amt)}
                    disabled={topupLoading || (paymentMethod === "doku" && !dokuEligible)}
                    style={{
                      padding: "12px 6px",
                      borderRadius: 11,
                      border: "1.5px solid #e2e8ff",
                      background: dokuEligible ? "#f8fafc" : "#f1f5f9",
                      color: dokuEligible ? "var(--text)" : "var(--text-mute)",
                      fontFamily: "inherit",
                      fontSize: ".85rem",
                      fontWeight: 800,
                      cursor: topupLoading ? "wait" : dokuEligible ? "pointer" : "not-allowed",
                      opacity: dokuEligible ? 1 : 0.6,
                      transition: "all .15s",
                      lineHeight: 1.2,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <span>Rp {(amt / 1000) >= 1000 ? `${amt / 1_000_000}jt` : `${amt / 1000}k`}</span>
                    {pp && <span style={{ fontSize: ".65rem", color: "#1a52b8", fontWeight: 700 }}>{fmtUSD(pp.total)}</span>}
                    {dokuTotal !== null && <span style={{ fontSize: ".62rem", color: "#1a52b8", fontWeight: 700 }}>pay Rp {dokuTotal.toLocaleString("id-ID")}</span>}
                    {paymentMethod === "doku" && !dokuEligible && <span style={{ fontSize: ".6rem", color: "var(--text-mute)", fontWeight: 700 }}>min Rp {(dokuCh!.minAmount! / 1000).toFixed(0)}k</span>}
                  </button>
                );
              })}
            </div>

            {/* Custom amount */}
            <div style={{ marginTop: 16, padding: 14, background: "#f8fafc", borderRadius: 12, border: "1.5px dashed #cbd5e1" }}>
              <label style={{ fontSize: ".78rem", color: "#475569", fontWeight: 700, display: "block", marginBottom: 6 }}>
                Or custom amount (Rp {CUSTOM_MIN.toLocaleString("id-ID")} to Rp {CUSTOM_MAX.toLocaleString("id-ID")})
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ flex: 1, display: "flex", alignItems: "center", background: "#fff", border: "1.5px solid #e2e8ff", borderRadius: 10, padding: "0 12px" }}>
                  <span style={{ color: "var(--text-dim)", fontWeight: 700, fontSize: ".9rem" }}>Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="50000"
                    value={customAmt ? Number(customAmt).toLocaleString("id-ID") : ""}
                    onChange={(e) => setCustomAmt(e.target.value.replace(/[^0-9]/g, ""))}
                    style={{
                      flex: 1,
                      padding: "11px 8px",
                      border: 0,
                      background: "transparent",
                      fontFamily: "inherit",
                      fontSize: ".95rem",
                      fontWeight: 700,
                      color: "var(--text)",
                      outline: "none",
                    }}
                  />
                </div>
                <button
                  onClick={() => {
                    const n = Number(customAmt);
                    if (!n || n < CUSTOM_MIN) return toast.error(`Minimum is Rp ${CUSTOM_MIN.toLocaleString("id-ID")}`);
                    if (n > CUSTOM_MAX) return toast.error(`Maximum is Rp ${CUSTOM_MAX.toLocaleString("id-ID")}`);
                    startTopup(n);
                  }}
                  disabled={topupLoading || !customAmt}
                  style={{
                    padding: "0 20px",
                    borderRadius: 10,
                    border: 0,
                    background: customAmt ? "linear-gradient(135deg,#2970ff,#1a52b8)" : "#cbd5e1",
                    color: "#fff",
                    fontFamily: "inherit",
                    fontSize: ".85rem",
                    fontWeight: 800,
                    cursor: (!customAmt || topupLoading) ? "not-allowed" : "pointer",
                  }}
                >
                  Top Up
                </button>
              </div>
            </div>

            {topupLoading && (
              <div style={{ textAlign: "center", marginTop: 14, fontSize: ".82rem", color: "#2970ff", fontWeight: 600 }}>Creating transaction…</div>
            )}
              </>
            )}
          </div>
          <style>{`
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes popIn { from { transform: scale(.92); opacity: 0; } to { transform: scale(1); opacity: 1; } }
          `}</style>
        </div>
      )}
      <SiteFooter />
    </>
  );
}

function TxRow({ tx, isLast }: { tx: Tx; isLast: boolean }) {
  const isCredit = tx.amount_idr > 0;
  const Icon = isCredit ? ArrowDownRight : ArrowUpRight;
  const color = isCredit ? "var(--success)" : "var(--danger)";
  const labelMap: Record<Tx["tx_type"], string> = {
    topup: "Top Up",
    spend: "Purchase",
    refund: "Refund",
    admin_add: "Admin Credit",
    admin_sub: "Admin Debit",
    bonus: "Bonus",
  };
  const dt = new Date(tx.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div style={{ display: "flex", padding: 14, gap: 12, alignItems: "center", borderBottom: isLast ? "none" : "1px solid #f1f5f9" }}>
      <div style={{ width: 36, height: 36, borderRadius: 9, background: `${color}15`, color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={18} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: ".88rem", fontWeight: 700, color: "var(--text)" }}>{labelMap[tx.tx_type]}</div>
        <div style={{ fontSize: ".74rem", color: "var(--text-dim)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {tx.description || "—"}
        </div>
        <div style={{ fontSize: ".68rem", color: "var(--text-mute)", fontWeight: 500, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
          <Clock size={10} /> {dt}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: ".92rem", fontWeight: 800, color }}>
          {isCredit ? "+" : ""}Rp {Math.abs(tx.amount_idr).toLocaleString("id-ID")}
        </div>
        <div style={{ fontSize: ".7rem", color: "var(--text-mute)", fontWeight: 600 }}>
          Balance: Rp {tx.balance_after.toLocaleString("id-ID")}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-mute)", fontSize: ".9rem", fontWeight: 500, background: "#fff", borderRadius: 16, border: "1px dashed #e2e8ff" }}>
      {text}
    </div>
  );
}
