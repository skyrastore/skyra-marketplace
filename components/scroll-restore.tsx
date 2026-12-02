"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Save + restore scroll position per URL across back/forward navigations.
// Lenis (SmoothScroll) hijacks native scroll with a transform on <html>,
// which breaks the browser's default scrollRestoration: back from a game
// detail page landed users near the bottom of home (2000 → 10578 on a
// 11k-tall doc). This component owns scroll restoration manually:
//
//   • scrollRestoration = "manual" so the browser stops guessing.
//   • On unmount of a pathname effect, save window.scrollY under that key.
//   • On mount, read back any saved y and scrollTo it (immediate, no
//     animation — the user's expectation when hitting back is instant).
//   • No saved y → scroll to top (new navigation).
export function ScrollRestore() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const saved = sessionStorage.getItem(`scroll:${pathname}`);
    if (saved !== null) {
      // rAF so this runs after the new page's first paint — otherwise
      // scrollHeight may still be shorter than the saved y.
      requestAnimationFrame(() => {
        window.scrollTo({ top: parseInt(saved, 10), left: 0, behavior: "instant" as ScrollBehavior });
      });
    } else {
      window.scrollTo(0, 0);
    }

    return () => {
      sessionStorage.setItem(`scroll:${pathname}`, String(window.scrollY));
    };
  }, [pathname]);

  return null;
}
