"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { GameGroup } from "@/lib/gameGroups";
import type { Game } from "@/lib/supabase";

// Modal shown when the user taps a multi-variant game card on the catalog.
// Uses the brand blue gradient as the full background (no separate white
// container) so the picker feels immersive. Each variant renders as a mini
// portrait card that pops in with a staggered spring animation. Close on
// backdrop click, Esc, or the X button.
export function VariantPicker({
  group,
  onClose,
}: {
  group: GameGroup | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!group) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [group, onClose]);

  if (!group) return null;

  return (
    <div
      onClick={onClose}
      className="var-picker-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        overflowY: "auto",
      }}
    >
      {/* Decorative orbs for extra depth — purely cosmetic, pointer-events none */}
      <div aria-hidden style={{ position: "absolute", top: "-15%", left: "-10%", width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(147,197,253,.55) 0%, rgba(147,197,253,0) 65%)", pointerEvents: "none", filter: "blur(20px)" }} />
      <div aria-hidden style={{ position: "absolute", bottom: "-20%", right: "-10%", width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle, rgba(168,85,247,.45) 0%, rgba(168,85,247,0) 70%)", pointerEvents: "none", filter: "blur(20px)" }} />

      <div
        onClick={(e) => e.stopPropagation()}
        className="var-picker-panel"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 760,
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "28px 24px 24px",
        }}
      >
        {/* Header: title + close */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              backgroundImage: group.display.image_url ? `url(${group.display.image_url})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
              background: group.display.image_url ? undefined : "linear-gradient(135deg,#60a5fa,#a78bfa)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 24,
              flexShrink: 0,
              boxShadow: "0 10px 24px rgba(0,0,0,.35), 0 0 0 3px rgba(255,255,255,.14)",
            }}
          >
            {!group.display.image_url && group.display.icon_emoji}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: "1.3rem", color: "#fff", lineHeight: 1.15, textShadow: "0 2px 12px rgba(0,0,0,.35)" }}>
              {group.display.name}
            </div>
            <div style={{ fontSize: ".82rem", color: "rgba(255,255,255,.78)", fontWeight: 600, marginTop: 3 }}>
              Choose your top-up method · {group.variants.length} options
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,.3)",
              background: "rgba(255,255,255,.14)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
              backdropFilter: "blur(8px)",
              transition: "background .15s, transform .12s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,.26)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,.14)"; }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Variants grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 14,
          }}
        >
          {group.variants.map((v, i) => (
            <div
              key={v.id}
              className="var-picker-card-wrap"
              style={{ animationDelay: `${0.06 + i * 0.06}s` }}
            >
              <VariantCard g={v} onClick={onClose} />
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        .var-picker-overlay {
          background:
            radial-gradient(1200px 600px at 20% -10%, rgba(74, 141, 255, 0.55) 0%, rgba(26, 82, 184, 0) 55%),
            radial-gradient(900px 500px at 90% 110%, rgba(168, 85, 247, 0.45) 0%, rgba(26, 82, 184, 0) 60%),
            linear-gradient(145deg, #0b1e42 0%, #1452b4 45%, #1a52b8 100%);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          animation: varPickerFade 0.22s ease;
        }
        .var-picker-panel {
          animation: varPickerPop 0.42s cubic-bezier(0.22, 1.6, 0.4, 1);
        }
        .var-picker-card-wrap {
          opacity: 0;
          animation: varPickerCardIn 0.5s cubic-bezier(0.22, 1.5, 0.4, 1) forwards;
        }
        @keyframes varPickerFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes varPickerPop {
          from { opacity: 0; transform: translateY(32px) scale(0.88); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes varPickerCardIn {
          from { opacity: 0; transform: translateY(20px) scale(0.92); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}

// Portrait card for a single variant inside the picker. Same cover image
// and Via-badge language as the catalog's SpecialCard, with a hover lift
// that reads as "tap me" against the dark modal backdrop.
function VariantCard({ g, onClick }: { g: Game; onClick?: () => void }) {
  const m = g.slug.match(/-via-([a-z]+)$|-([a-z]+)$/i);
  const rawVariant = (m?.[1] || m?.[2] || "").toLowerCase();
  const variantLabelText = rawVariant
    ? rawVariant === "id"
      ? "Via ID"
      : "Via " + rawVariant.charAt(0).toUpperCase() + rawVariant.slice(1)
    : "";
  const badgeBg =
    rawVariant === "login"
      ? "linear-gradient(135deg,#f97316,#ef4444)"
      : rawVariant === "username"
      ? "linear-gradient(135deg,#10b981,#059669)"
      : rawVariant === "id"
      ? "linear-gradient(135deg,#3b82f6,#1d4ed8)"
      : rawVariant === "gift"
      ? "linear-gradient(135deg,#ec4899,#a855f7)"
      : rawVariant === "adstore"
      ? "linear-gradient(135deg,#f59e0b,#d97706)"
      : "linear-gradient(135deg,#64748b,#475569)";

  const content = (
    <>
      {variantLabelText && (
        <span
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            zIndex: 2,
            padding: "5px 11px",
            borderRadius: 9,
            fontSize: ".67rem",
            fontWeight: 900,
            letterSpacing: ".04em",
            color: "#fff",
            background: badgeBg,
            boxShadow: "0 4px 12px rgba(0,0,0,.35)",
          }}
        >
          {variantLabelText}
        </span>
      )}
      <img
        src={g.image_url || "https://via.placeholder.com/200x260/1a52b8/ffffff?text=" + encodeURIComponent(g.name)}
        alt={g.name}
        loading="lazy"
        style={{
          width: "100%",
          aspectRatio: "3 / 4",
          objectFit: "cover",
          display: "block",
        }}
      />
      <div
        style={{
          padding: "12px 13px 14px",
          background: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 5,
          flex: 1,
        }}
      >
        <div style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: ".9rem", color: "#0f172a", lineHeight: 1.25 }}>
          {g.name}
        </div>
        {g.instructions && (
          <div style={{ fontSize: ".7rem", color: "#64748b", fontWeight: 500, lineHeight: 1.4, flex: 1 }}>
            {g.instructions.length > 70 ? g.instructions.slice(0, 67) + "…" : g.instructions}
          </div>
        )}
        <div
          style={{
            marginTop: 8,
            padding: "8px 10px",
            borderRadius: 9,
            background: "linear-gradient(135deg,#1452b4,#2272dc,#4a8dff)",
            color: "#fff",
            fontFamily: "'Fredoka'",
            fontWeight: 600,
            fontSize: ".74rem",
            letterSpacing: ".04em",
            textAlign: "center",
            boxShadow: "0 4px 14px rgba(34,114,220,.5)",
          }}
        >
          {g.external_url ? "ORDER NOW" : "TOP UP NOW"}
        </div>
      </div>
    </>
  );

  const sharedCardStyle: React.CSSProperties = {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    borderRadius: 16,
    overflow: "hidden",
    background: "#fff",
    textDecoration: "none",
    color: "#0f172a",
    cursor: "pointer",
    transition: "transform .2s cubic-bezier(.34,1.56,.64,1), box-shadow .2s",
    boxShadow: "0 10px 26px rgba(0,0,0,.28), 0 0 0 1px rgba(255,255,255,.08)",
  };

  const handleEnter = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "translateY(-4px) scale(1.02)";
    e.currentTarget.style.boxShadow = "0 18px 42px rgba(0,0,0,.4), 0 0 0 2px rgba(255,255,255,.3)";
  };
  const handleLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
    e.currentTarget.style.boxShadow = "0 10px 26px rgba(0,0,0,.28), 0 0 0 1px rgba(255,255,255,.08)";
  };

  if (g.external_url) {
    return (
      <a
        href={g.external_url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        style={sharedCardStyle}
      >
        {content}
      </a>
    );
  }
  return (
    <Link
      href={`/game/${g.slug}`}
      onClick={onClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={sharedCardStyle}
    >
      {content}
    </Link>
  );
}
