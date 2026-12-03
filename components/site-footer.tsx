"use client";

import Link from "next/link";
import { useI18n } from "./i18n-provider";
import { SupportChannels } from "./legal-page";
import { Shield, Zap, Undo2, Clock } from "lucide-react";

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";

// Payment method logos — SVG hosted in /public/payment. Only show channels
// that are actually live right now; GoPay / OVO / DANA / ShopeePay / cards
// come back once the gateway activates them (currently inactive in both
// DOKU + iPaymu merchant dashboards). QRIS is only reliable under iPaymu
// once verified; keep it listed because that's the gateway we'll flip to
// on launch.
const PAYMENT_METHODS: { label: string; src: string }[] = [
  { label: "QRIS",       src: "/payment/qris.svg" },
  { label: "BCA",        src: "/payment/bca.svg" },
  { label: "Mandiri",    src: "/payment/mandiri.svg" },
  { label: "BRI",        src: "/payment/bri.svg" },
  { label: "BNI",        src: "/payment/bni.svg" },
];

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <>
      <footer>
        {/* Trust badges strip */}
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto 28px",
            background: "rgba(255,255,255,.06)",
            border: "1px solid rgba(255,255,255,.14)",
            borderRadius: 18,
            padding: "18px 20px",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 14,
            backdropFilter: "blur(8px)",
          }}
          className="trust-grid"
        >
          <TrustItem Icon={Zap} title="Fast Delivery" sub="Auto-processed in 5–30 minutes" />
          <TrustItem Icon={Shield} title="Secure Payment" sub="Bank-grade SSL encryption" />
          <TrustItem Icon={Undo2} title="100% Refund" sub="Failed order = money back" />
          <TrustItem Icon={Clock} title="24/7 Support" sub="Response in under 5 minutes" />
        </div>

        {/* Payment methods strip */}
        <div style={{ maxWidth: 1280, margin: "0 auto 36px" }}>
          <div style={{ fontSize: ".7rem", fontWeight: 800, color: "rgba(255,255,255,.55)", letterSpacing: ".15em", marginBottom: 10, textAlign: "center" }}>
            PAYMENT METHODS
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", alignItems: "center" }}>
            {PAYMENT_METHODS.map((pm) => (
              <span
                key={pm.label}
                title={pm.label}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 36,
                  minWidth: 56,
                  padding: "6px 10px",
                  borderRadius: 7,
                  background: "#fff",
                  boxShadow: "0 2px 8px rgba(0,0,0,.18)",
                  border: "1px solid rgba(255,255,255,.08)",
                }}
              >
                <img
                  src={pm.src}
                  alt={pm.label}
                  style={{ maxHeight: 22, maxWidth: 60, objectFit: "contain", display: "block" }}
                />
              </span>
            ))}
          </div>
        </div>

        {/* Centered brand block */}
        <div
          style={{
            maxWidth: 820,
            margin: "0 auto 32px",
            textAlign: "center",
            padding: "0 16px",
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <img src={LOGO_URL} alt="Skyra" style={{ width: 42, height: 42, borderRadius: 11, objectFit: "cover" }} />
            <span style={{ fontFamily: "'Fredoka',system-ui,sans-serif", fontWeight: 700, fontSize: "1.35rem", letterSpacing: 2, color: "#fff" }}>
              SKYRA STORE
            </span>
          </div>
          <p style={{ fontSize: ".84rem", color: "rgba(255,255,255,.72)", lineHeight: 1.7, fontWeight: 500, marginBottom: 0 }}>
            {t("foot.desc")}
          </p>
        </div>

        {/* Customer Support — clickable email / IG / WA cards */}
        <div style={{ maxWidth: 820, margin: "0 auto 36px", padding: "0 16px" }}>
          <div
            style={{
              fontSize: ".7rem",
              fontWeight: 800,
              color: "rgba(255,255,255,.55)",
              letterSpacing: ".15em",
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            CUSTOMER SUPPORT
          </div>
          <p
            style={{
              fontSize: ".82rem",
              color: "rgba(255,255,255,.7)",
              textAlign: "center",
              marginBottom: 18,
              fontWeight: 500,
              lineHeight: 1.6,
            }}
          >
            For suggestions, questions or complaints, reach us through any of the channels below.
          </p>
          <SupportChannels />
          <div
            style={{
              marginTop: 14,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              width: "100%",
              justifyContent: "center",
              fontSize: ".74rem",
              fontWeight: 600,
              color: "rgba(255,255,255,.55)",
            }}
          >
            <Clock size={12} /> Online 24/7, response under 5 minutes
          </div>
        </div>

        {/* Business address — small strip above the copyright. Shown
            unconditionally so payment-gateway reviewers can verify the
            merchant has a registered Indonesian address without leaving
            the footer. Matches what /contact shows verbatim. */}
        <div style={{ maxWidth: 820, margin: "0 auto 12px", padding: "0 16px", textAlign: "center", fontSize: ".72rem", color: "rgba(255,255,255,.5)", lineHeight: 1.6, fontWeight: 500 }}>
          Skyra Store · Jln. Persatuan 1 No. 101, Wonoplintahan, Prambon, Sidoarjo, Jawa Timur 61264, Indonesia
        </div>

        {/* Bottom strip — copyright + legal links (matches reference) */}
        <div className="foot-bottom">
          <div className="foot-copy">© 2026 Skyra Store. All Rights Reserved.</div>
          <div className="foot-legal">
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/refund">Refund Policy</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/terms">Website Terms and Conditions</Link>
            <Link href="/user-terms">User Terms &amp; Conditions</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @media (max-width: 720px) {
          :global(.trust-grid) {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </>
  );
}

function TrustItem({ Icon, title, sub }: { Icon: React.ElementType; title: string; sub: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: "linear-gradient(135deg,rgba(123,195,255,.25),rgba(168,85,247,.25))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#7bc3ff",
          flexShrink: 0,
        }}
      >
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: ".78rem", fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: ".68rem", color: "rgba(255,255,255,.65)", marginTop: 2, fontWeight: 500 }}>{sub}</div>
      </div>
    </div>
  );
}

