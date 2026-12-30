"use client";

import { useEffect } from "react";

/**
 * Lightweight, zero-LCP-impact cinematic polish layer:
 * 1. Below-the-fold editorial section reveals (never hides hero / above-the-fold content).
 * 2. Desktop fine-pointer specular cursor spotlight (--mx / --my) on cards and glass panels.
 * Fully disabled under prefers-reduced-motion: reduce.
 */
export function CinematicPolishLayer() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    // 1. Editorial section reveals for below-the-fold sections only
    const sections = Array.from(document.querySelectorAll("main > section, #main > section"));
    const belowFold = sections.filter((el, idx) => {
      if (idx === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.top > window.innerHeight * 0.92;
    });

    let io: IntersectionObserver | null = null;
    if (belowFold.length > 0 && typeof IntersectionObserver !== "undefined") {
      belowFold.forEach((el) => el.classList.add("cs-reveal-init"));
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("cs-revealed");
              io?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.06, rootMargin: "0px 0px -4% 0px" }
      );
      belowFold.forEach((el) => io?.observe(el));
    }

    // 2. Desktop fine-pointer specular spotlight on cards & glass panels
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) {
      return () => io?.disconnect();
    }

    let rafId = 0;
    let lastEvent: PointerEvent | null = null;

    const updateSpotlight = () => {
      rafId = 0;
      const e = lastEvent;
      if (!e) return;
      const target = (e.target as HTMLElement | null)?.closest?.(
        "article, .glass-panel, [data-spotlight]"
      ) as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
      target.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
    };

    const onMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!rafId) rafId = window.requestAnimationFrame(updateSpotlight);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}
