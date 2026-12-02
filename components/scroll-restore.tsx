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

  // Attach the scroll listener once for the whole app lifetime. Lenis
  // doesn't dispatch native window 'scroll' events (verified: handler
  // never fired on wheel/touch/programmatic scroll), so we subscribe to
  // Lenis's own emitter and fall back to window scroll if Lenis isn't up
  // yet. SmoothScroll mounts before ScrollRestore in layout.tsx so by the
  // time this effect runs __skyraLenis is already set; the window fallback
  // is for robustness and dev reloads.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    let ticking = false;
    const save = (y: number) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        sessionStorage.setItem(`scroll:${pathnameRef.current}`, String(y));
        ticking = false;
      });
    };

    const lenis = window.__skyraLenis;
    if (lenis) {
      const onLenisScroll = (e: { scroll: number }) => save(e.scroll);
      lenis.on("scroll", onLenisScroll);
      return () => {
        lenis.off("scroll", onLenisScroll);
      };
    }
    const onWindowScroll = () => save(window.scrollY);
    window.addEventListener("scroll", onWindowScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onWindowScroll);
    };
  }, []);

  // Restore on every pathname change. Pages like home fetch the catalog
  // from Supabase after mount, so scrollHeight starts small (~1000px) and
  // grows once data lands (~11kpx). If we call scrollTo(5000) before that,
  // Lenis clamps to maxScroll of the still-short document — leaving the
  // user at the bottom of a collapsed page. We retry until scrollHeight
  // can accommodate the target or 2s has passed (give up).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const saved = sessionStorage.getItem(`scroll:${pathname}`);
    const targetY = saved !== null ? parseInt(saved, 10) : 0;

    const doScroll = (y: number) => {
      const lenis = window.__skyraLenis;
      if (lenis) lenis.scrollTo(y, { immediate: true, lock: true, force: true });
      else window.scrollTo({ top: y, left: 0, behavior: "instant" as ScrollBehavior });
    };

    if (targetY === 0) {
      requestAnimationFrame(() => doScroll(0));
      return;
    }

    let attempts = 0;
    const maxAttempts = 14;
    let cancelled = false;
    const tryRestore = () => {
      if (cancelled) return;
      attempts++;
      const maxScrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScrollable >= targetY - 50 || attempts >= maxAttempts) {
        doScroll(targetY);
        return;
      }
      setTimeout(tryRestore, 150);
    };
    requestAnimationFrame(tryRestore);
    return () => { cancelled = true; };
  }, [pathname]);

  return null;
}
