"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Keep the Lenis instance reachable to ScrollRestore (it needs lenis.scrollTo
// for back-nav restore — plain window.scrollTo gets undone by Lenis's next
// raf tick).
declare global {
  interface Window {
    __skyraLenis?: Lenis;
  }
}

export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    window.__skyraLenis = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      delete window.__skyraLenis;
    };
  }, []);

  return null;
}
