"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { GameGroup } from "@/lib/gameGroups";
import { variantLabel } from "@/lib/gameGroups";

// Modal shown when the user taps a multi-variant game card on the catalog.
// Lists every variant (e.g. Sky Via Login / ID / Gift) and routes the click
// to the variant's detail page. Close on backdrop click, Esc, or the X.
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
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#ffffff",
          borderRadius: 20,
          padding: 20,
          boxShadow: "0 30px 80px rgba(2, 10, 32, 0.45)",
          animation: "varPickerPop .22s cubic-bezier(.3,1.3,.5,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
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
            <div style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: "1.05rem", color: "#0f172a", lineHeight: 1.2 }}>
              {group.display.name}
            </div>
            <div style={{ fontSize: ".78rem", color: "#64748b", fontWeight: 600, marginTop: 2 }}>
              Choose a top-up method
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 32,
              height: 32,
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

        <div style={{ display: "grid", gap: 10 }}>
          {group.variants.map((v) => (
            <Link
              key={v.id}
              href={`/game/${v.slug}`}
              onClick={onClose}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 16px",
                borderRadius: 14,
                background: "#f8fafc",
                border: "1.5px solid #e2e8ff",
                textDecoration: "none",
                color: "#0f172a",
                transition: "border-color .15s, background .15s, transform .12s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#2272dc";
                e.currentTarget.style.background = "#eff6ff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8ff";
                e.currentTarget.style.background = "#f8fafc";
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#1a52b8,#2272dc)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Fredoka'",
                  fontWeight: 700,
                  fontSize: ".78rem",
                  flexShrink: 0,
                  padding: "0 8px",
                  whiteSpace: "nowrap",
                }}
              >
                {variantLabel(v)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: ".92rem", lineHeight: 1.25 }}>
                  {v.name}
                </div>
                {v.instructions && (
                  <div style={{ fontSize: ".75rem", color: "#64748b", fontWeight: 500, marginTop: 3, lineHeight: 1.35 }}>
                    {v.instructions.length > 110 ? v.instructions.slice(0, 107) + "…" : v.instructions}
                  </div>
                )}
              </div>
            </Link>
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
