"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { GameGroup } from "@/lib/gameGroups";
import type { Game } from "@/lib/supabase";

// Modal shown when the user taps a multi-variant game card on the catalog.
// Renders each variant as the same portrait-style card used on the home
// page's special-grid, so the picker feels like a zoomed-in slice of the
// catalog rather than a different listing. Close on backdrop click, Esc,
// or the X button.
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
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        background: "rgba(2, 10, 32, 0.55)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        animation: "varPickerFade .18s ease",
        overflowY: "auto",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 720,
          background: "#ffffff",
          borderRadius: 20,
          padding: 20,
          boxShadow: "0 30px 80px rgba(2, 10, 32, 0.45)",
          animation: "varPickerPop .22s cubic-bezier(.3,1.3,.5,1)",
          maxHeight: "92vh",
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundImage: group.display.image_url ? `url(${group.display.image_url})` : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
              background: group.display.image_url ? undefined : "linear-gradient(135deg,#1a52b8,#4a8dff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 22,
              flexShrink: 0,
            }}
          >
            {!group.display.image_url && group.display.icon_emoji}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: "1.15rem", color: "#0f172a", lineHeight: 1.2 }}>
              {group.display.name}
            </div>
            <div style={{ fontSize: ".78rem", color: "#64748b", fontWeight: 600, marginTop: 2 }}>
              Choose your top-up method · {group.variants.length} options
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: "1px solid #e2e8ff",
              background: "#f8fafc",
              color: "#334155",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
          }}
        >
          {group.variants.map((v) => (
            <VariantCard key={v.id} g={v} onClick={onClose} />
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes varPickerFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes varPickerPop {
          from { opacity: 0; transform: translateY(16px) scale(.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}

// Portrait card for a single variant inside the picker. Mirrors the
// visual language of SpecialCard on the home page (cover image, variant
// badge, name, short description, bottom CTA) so the picker reads as the
// same catalog style rather than a different list widget.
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
            padding: "4px 10px",
            borderRadius: 8,
            fontSize: ".65rem",
            fontWeight: 900,
            letterSpacing: ".04em",
            color: "#fff",
            background: badgeBg,
            boxShadow: "0 2px 8px rgba(0,0,0,.2)",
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
          padding: "11px 12px 13px",
          background: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          flex: 1,
        }}
      >
        <div style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: ".85rem", color: "#0f172a", lineHeight: 1.25 }}>
          {g.name}
        </div>
        {g.instructions && (
          <div style={{ fontSize: ".68rem", color: "#64748b", fontWeight: 500, lineHeight: 1.35, flex: 1 }}>
            {g.instructions.length > 70 ? g.instructions.slice(0, 67) + "…" : g.instructions}
          </div>
        )}
        <div
          style={{
            marginTop: 8,
            padding: "7px 10px",
            borderRadius: 8,
            background: "linear-gradient(135deg,#1452b4,#2272dc)",
            color: "#fff",
            fontFamily: "'Fredoka'",
            fontWeight: 600,
            fontSize: ".72rem",
            letterSpacing: ".04em",
            textAlign: "center",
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
    borderRadius: 14,
    overflow: "hidden",
    background: "#f8fafc",
    border: "1.5px solid #e2e8ff",
    textDecoration: "none",
    color: "#0f172a",
    cursor: "pointer",
    transition: "border-color .15s, transform .12s, box-shadow .15s",
    boxShadow: "0 4px 12px rgba(15,23,42,.08)",
  };

  if (g.external_url) {
    return (
      <a
        href={g.external_url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        style={sharedCardStyle}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={`/game/${g.slug}`} onClick={onClick} style={sharedCardStyle}>
      {content}
    </Link>
  );
}
