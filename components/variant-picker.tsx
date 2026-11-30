"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { GameGroup } from "@/lib/gameGroups";
import { variantLabel } from "@/lib/gameGroups";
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
    // Lock the page scroll while the picker is open. Pin the body in place
    // instead of just setting overflow:hidden so iOS and the browser's
    // scrollbar-gutter don't keep the outer scrollbar visible, which looked
    // like the backdrop was still scrollable from inside the modal.
    const scrollY = window.scrollY;
    const prevBody = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
    };
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.position = prevBody.position;
      document.body.style.top = prevBody.top;
      document.body.style.left = prevBody.left;
      document.body.style.right = prevBody.right;
      document.body.style.width = prevBody.width;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.scrollTo(0, scrollY);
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
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "4vh 20px",
        // Scroll on the OVERLAY so wheel/trackpad gestures land here no
        // matter where the cursor sits inside the backdrop. Previous build
        // put overflow on the panel, which trapped scroll only when the
        // cursor sat directly over the scrollable child and left trackpad
        // users unable to scroll from the padding area around the panel.
        overflowY: "auto",
        overscrollBehavior: "contain",
        WebkitOverflowScrolling: "touch",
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
          padding: "28px 24px 24px",
          flexShrink: 0,
        }}
      >
        {/* Header: title + close. No icon chip — the cards below already carry
            the cover art, repeating it in the header reads as an empty slot
            (users thought it was a broken placeholder). */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: "1.45rem", color: "#fff", lineHeight: 1.15, textShadow: "0 2px 12px rgba(0,0,0,.35)" }}>
              {group.display.name}
            </div>
            <div style={{ fontSize: ".82rem", color: "rgba(255,255,255,.78)", fontWeight: 600, marginTop: 4 }}>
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
              <VariantCard g={v} groupDisplayName={group.display.name} onClick={onClose} />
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
function VariantCard({ g, groupDisplayName, onClick }: { g: Game; groupDisplayName?: string; onClick?: () => void }) {
  const variantLabelText = variantLabel(g, groupDisplayName);
  // Pick badge color from the label's keyword — keeps the gradient pool
  // small and legible even for unusual labels ("Via Login 2", "Thailand").
  const labelLower = variantLabelText.toLowerCase();
  const badgeBg = labelLower.includes("login")
    ? "linear-gradient(135deg,#f97316,#ef4444)"
    : labelLower.includes("username")
    ? "linear-gradient(135deg,#10b981,#059669)"
    : labelLower.includes("gift")
    ? "linear-gradient(135deg,#ec4899,#a855f7)"
    : labelLower === "id" || labelLower === "id 2"
    ? "linear-gradient(135deg,#3b82f6,#1d4ed8)"
    : labelLower.includes("global")
    ? "linear-gradient(135deg,#14b8a6,#0f766e)"
    : labelLower.includes("max")
    ? "linear-gradient(135deg,#eab308,#ca8a04)"
    : labelLower.includes("lite")
    ? "linear-gradient(135deg,#60a5fa,#3b82f6)"
    : "linear-gradient(135deg,#6366f1,#8b5cf6)";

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
          flex: 1,
        }}
      >
        {/* Full game name is the modal header — repeating it here produced
            lines like "Mobile Legends: Bang Bang Indonesia" under every card.
            The variant badge at top-left of the image already names the
            region / method. CTA button alone is enough. */}
        <div
          style={{
            padding: "10px 10px",
            borderRadius: 9,
            background: "linear-gradient(135deg,#1452b4,#2272dc,#4a8dff)",
            color: "#fff",
            fontFamily: "'Fredoka'",
            fontWeight: 600,
            fontSize: ".78rem",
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
