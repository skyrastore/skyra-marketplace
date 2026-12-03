"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Save + restore scroll position per URL — but only on back/forward.
//
// Lenis (SmoothScroll) hijacks native scroll with a transform on <html>,
// which breaks the browser's default scrollRestoration. We own it manually:
//
//   • scrollRestoration = "manual" so the browser stops guessing.
//   • Continuous throttled scroll listener keeps sessionStorage current.
//     React effect cleanup runs AFTER Next.js has already scrolled to top
//     on route change, so saving in cleanup captures 0 instead of the real
//     leaving position.
//   • Restore only when the pathname change came from a browser back/
//     forward (popstate). Fresh forward navigations (clicking a game card,
//     typing in the URL, opening a share link) should land at the top —
//     before this guard, revisiting a game you had previously scrolled on
//     silently jumped to that saved Y, which Hera reported as "beberapa
//     item kalo dibuka malah auto scroll down" (2026-12-03 video).
//   • Deep Y restores retry until the new page's content has laid out,
//     because home-style pages fetch the catalog from Supabase after
//     mount and scrollHeight starts small (~1000px) and grows to ~11k.
export function ScrollRestore() {
  const pathname = usePathname();
  // pathname inside the scroll listener closure needs to be the live value,
  // not the one captured when the listener was attached.
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  // One-shot flag the popstate listener sets. The pathname-change effect
  // reads + clears it, so it only takes effect for the very next
  // navigation after a back/forward. A subsequent forward click clears
  // the flag naturally (the effect reads null), landing at top.
  const popNavRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    // Mark the next pathname change as a back/forward so the restore
    // effect knows to pull the saved Y. Listener is attached once for
    // the whole app lifetime.
    const onPop = () => {
      popNavRef.current = true;
    };
    window.addEventListener("popstate", onPop);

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
        window.removeEventListener("popstate", onPop);
        lenis.off("scroll", onLenisScroll);
      };
    }
    const onWindowScroll = () => save(window.scrollY);
    window.addEventListener("scroll", onWindowScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("scroll", onWindowScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Consume the one-shot popstate flag. Forward navigations (push)
    // leave it false, so they always land at top. Back/forward sets it
    // true once; we read + reset immediately.
    const isPopNav = popNavRef.current;
    popNavRef.current = false;

    const saved = isPopNav ? sessionStorage.getItem(`scroll:${pathname}`) : null;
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
