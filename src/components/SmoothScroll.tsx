"use client";

// Lenis smooth scrolling, wired into GSAP ScrollTrigger so pinned/scrubbed
// animations stay in sync with the eased scroll position. Disabled entirely
// for users who prefer reduced motion (native scroll takes over).

import { useEffect } from "react";

declare global {
  interface Window {
    __lenis?: import("lenis").default;
  }
}

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    void import("lenis").then(({ default: Lenis }) => {
      if (disposed) return;
      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.6,
      });
      window.__lenis = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);

      // Keep ScrollTrigger's cached positions honest as Lenis eases the scroll.
      void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (disposed) return;
        lenis.on("scroll", ScrollTrigger.update);
      });

      // Route in-page anchor links through Lenis for an eased jump.
      const onClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
        const anchor = (event.target as HTMLElement)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
        const href = anchor?.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (target) {
          event.preventDefault();
          lenis.scrollTo(target as HTMLElement, { offset: -90 });
        }
      };
      document.addEventListener("click", onClick);

      cleanup = () => {
        document.removeEventListener("click", onClick);
        lenis.destroy();
        delete window.__lenis;
      };
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      cleanup?.();
    };
  }, []);

  return null;
}
