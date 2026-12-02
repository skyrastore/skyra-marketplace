"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { GameGroup } from "@/lib/gameGroups";
import { variantLabel } from "@/lib/gameGroups";
import type { Game } from "@/lib/supabase";
import { optimizeImageUrl } from "@/lib/image-url";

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
    // Why no body position:fixed lock: pinning the body ate trackpad wheel
    // events on desktop (reported by Hera 2026-11-30). The overlay below
    // uses overflow:auto + overscroll-behavior:contain, which keeps page
    // scroll from chaining to the body behind the modal without needing to
    // freeze the body at all. The visible page behind the modal does not
    // move because trackpad input lands on the overlay first and stays
    // there.
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevBodyOverflow;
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
        overflowY: "auto",
        overscrollBehavior: "contain",
        WebkitOverflowScrolling: "touch",
        touchAction: "pan-y",
        padding: "4vh 20px",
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
          margin: "0 auto",
          padding: "28px 24px 24px",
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
            <div style={{ fontSize: ".9rem", color: "rgba(255,255,255,.88)", fontWeight: 600, marginTop: 6 }}>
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
  // Badge text is small (~10 px) — each gradient's worst stop must clear
  // 4.5:1 against white. Values picked to keep the hue but drop a tier so
  // the WCAG ratio passes everywhere.
  const badgeBg = labelLower.includes("login")
    ? "linear-gradient(135deg,#c2410c,#b91c1c)"
    : labelLower.includes("username")
    ? "linear-gradient(135deg,#047857,#065f46)"
    : labelLower.includes("gift")
    ? "linear-gradient(135deg,#be185d,#7e22ce)"
    : labelLower === "id" || labelLower === "id 2"
    ? "linear-gradient(135deg,#1d4ed8,#1e40af)"
    : labelLower.includes("global")
    ? "linear-gradient(135deg,#0f766e,#115e59)"
    : labelLower.includes("max")
    ? "linear-gradient(135deg,#a16207,#854d0e)"
    : labelLower.includes("lite")
    ? "linear-gradient(135deg,#1d4ed8,#1e40af)"
    : "linear-gradient(135deg,#4338ca,#6d28d9)";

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
        src={g.image_url
          ? optimizeImageUrl(g.image_url, { width: 480, height: 640, sharpen: 2 })
          : `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 260'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%231a52b8'/><stop offset='1' stop-color='%234a8dff'/></linearGradient></defs><rect width='200' height='260' fill='url(%23g)'/><text x='100' y='135' font-family='system-ui,sans-serif' font-size='14' font-weight='700' text-anchor='middle' fill='white'>${encodeURIComponent(g.name.slice(0, 16))}</text></svg>`}
        alt={g.name}
        loading="lazy"
        onError={(e) => {
          // Weserv unavailable → fall back to raw source so the card still
          // shows something (blurry is better than a broken image icon).
          const img = e.currentTarget;
          if (g.image_url && img.src !== g.image_url) img.src = g.image_url;
        }}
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
    transition: "transform .2s cubic-bezier(.2,0,0,1), box-shadow .2s",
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
