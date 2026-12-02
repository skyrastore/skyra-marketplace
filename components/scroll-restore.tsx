"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Save + restore scroll position per URL across back/forward navigations.
// Lenis (SmoothScroll) hijacks native scroll with a transform on <html>,
// which breaks the browser's default scrollRestoration: back from a game
// detail page landed users near the bottom of home (Y=2000 → Y=10578 on
// an 11k-tall doc). This component owns scroll restoration manually:
//
//   • scrollRestoration = "manual" so the browser stops guessing.
//   • Continuous throttled scroll listener keeps sessionStorage current —
//     React effect cleanup runs AFTER Next.js has already scrolled to top
//     on route change, so saving in cleanup captures 0 instead of the real
//     leaving position. (Verified: scroll:/ stored "0" even after
//     scrolling to Y=2000, because cleanup fired post-reset.)
//   • On mount of a new pathname, read any saved y and hand it to Lenis
//     with { immediate, lock, force } — plain window.scrollTo gets
//     reverted by Lenis's next raf tick. Double-rAF gives the new page's
//     content time to lay out before we jump to a deep Y.
export function ScrollRestore() {
  const pathname = usePathname();
  // pathname inside the scroll listener closure needs to be the live value,
  // not the one captured when the listener was attached.
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  // Attach the scroll listener once for the whole app lifetime.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        sessionStorage.setItem(`scroll:${pathnameRef.current}`, String(window.scrollY));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Restore on every pathname change.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const saved = sessionStorage.getItem(`scroll:${pathname}`);
    const targetY = saved !== null ? parseInt(saved, 10) : 0;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const lenis = window.__skyraLenis;
        if (lenis) {
          lenis.scrollTo(targetY, { immediate: true, lock: true, force: true });
        } else {
          window.scrollTo({ top: targetY, left: 0, behavior: "instant" as ScrollBehavior });
        }
      });
    });
  }, [pathname]);

  return null;
}
