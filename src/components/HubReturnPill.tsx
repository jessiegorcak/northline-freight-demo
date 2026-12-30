"use client";
import { useEffect, useState } from "react";
import { CinematicHubLink } from "./CinematicHubLink";

type Placement = { right: boolean; bottom: number };

const findPlacement = (): Placement => {
  const pill = document.querySelector<HTMLElement>("[data-cinematic-hub-pill]");
  if (!pill) return { right: false, bottom: 12 };
  const W = window.innerWidth, H = window.innerHeight;
  const w = pill.offsetWidth || 57, h = pill.offsetHeight || 28;
  const obstacles: { l: number; t: number; r: number; b: number; weight: number }[] = [];
  const visible = (e: Element) => {
    if (typeof e.checkVisibility === "function") return e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    const s = getComputedStyle(e);
    return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.05;
  };
  const add = (r: DOMRect, weight: number) => {
    if (r.width <= 0 || r.height <= 0 || r.bottom <= 80 || r.top >= H || r.right <= 0 || r.left >= W) return;
    obstacles.push({ l: r.left - 4, t: r.top - 4, r: r.right + 4, b: r.bottom + 4, weight });
  };
  for (const e of document.querySelectorAll("a,button,input,select,textarea,[role=button],[role=slider],[role=tab],[data-site-utility]")) {
    if (pill.contains(e) || e.contains(pill)) continue;
    const r = e.getBoundingClientRect();
    if (r.width > W * 0.9 && r.height > H * 0.5) continue;
    if (r.bottom < 80 || r.top > H || r.width === 0 || r.height === 0) continue;
    if (visible(e)) add(r, 12);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent || !n.textContent.trim()) continue;
    const e = n.parentElement;
    if (!e || pill.contains(e) || ["SCRIPT","STYLE","NOSCRIPT"].includes(e.tagName)) continue;
    const pr = e.getBoundingClientRect();
    if (pr.bottom < 80 || pr.top > H || pr.width === 0) continue;
    if (!visible(e)) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) add(r, 4);
  }
  for (const e of document.querySelectorAll<HTMLElement>('div[class*="rounded"],div[class*="fixed"],aside[class*="fixed"]')) {
    if (pill.contains(e) || e.contains(pill)) continue;
    const r = e.getBoundingClientRect();
    if (r.bottom < H * 0.5 || r.top >= H || r.width < 20 || r.height < 20) continue;
    if (r.width * r.height > W * H * 0.45) continue;
    if (!visible(e)) continue;
    const s = getComputedStyle(e);
    const bg = s.backgroundColor;
    const hasBackground = bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)";
    if (hasBackground || s.position === "fixed") add(r, hasBackground ? 3 : 1);
  }
  const candidates = [];
  const ys = [12, 48, 76, 108, 144, 184, 224, 264];
  for (let i = 0; i < ys.length; i++) {
    const y = H - ys[i] - h;
    candidates.push({ x: 12, y, penalty: i * 18 + 0 });
    candidates.push({ x: W - w - 12, y, penalty: i * 18 + 8 });
  }
  candidates.push({ x: W - w - 12, y: 110, penalty: 180 });
  candidates.push({ x: 12, y: 110, penalty: 184 });
  let best = candidates[0], bestScore = Infinity;
  for (const c of candidates) {
    let score = c.penalty;
    for (const o of obstacles) {
      const iw = Math.min(c.x + w, o.r) - Math.max(c.x, o.l);
      const ih = Math.min(c.y + h, o.b) - Math.max(c.y, o.t);
      if (iw > 0 && ih > 0) score += o.weight * (20 + 100 * iw * ih / (w * h));
    }
    if (score < bestScore) { best = c; bestScore = score; }
  }
  const right = best.x > W / 2;
  const bottom = Math.max(12, Math.round(H - best.y - h));
  return { right, bottom };
};

export function HubReturnPill() {
  const [faded, setFaded] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placement, setPlacement] = useState<Placement>({ right: false, bottom: 12 });

  useEffect(() => {
    const place = () => {
      if (window.scrollY > 24) return;
      const next = findPlacement();
      setPlacement((prev) => prev.right === next.right && prev.bottom === next.bottom ? prev : next);
    };
    const frame = requestAnimationFrame(place);
    const timers = [800, 1800, 3500].map((ms) => window.setTimeout(place, ms));
    window.addEventListener("resize", place);
    window.addEventListener("load", place);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("resize", place);
      window.removeEventListener("load", place);
    };
  }, []);

  useEffect(() => {
    const update = () => {
      setFaded(window.scrollY > 24 || document.documentElement.scrollTop > 24 || document.body.scrollTop > 24);
    };
    update();
    window.addEventListener("scroll", update, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", update, true);
  }, []);

  const hidden = faded && !focused;
  return (
    <CinematicHubLink
      arrow={false}
      data-cinematic-hub-pill="true"
      data-hub-faded={hidden ? "true" : "false"}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        position: "fixed",
        left: placement.right ? "auto" : "max(12px, env(safe-area-inset-left))",
        right: placement.right ? "max(12px, env(safe-area-inset-right))" : "auto",
        bottom: placement.bottom === 12 ? "max(12px, env(safe-area-inset-bottom))" : placement.bottom,
        zIndex: 35,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "6px 10px",
        borderRadius: 999,
        border: "1px solid rgba(255,255,255,0.22)",
        backgroundColor: "rgba(20,18,22,0.72)",
        color: "#ffffff",
        fontSize: 11,
        lineHeight: "14px",
        fontWeight: 500,
        textDecoration: "none",
        whiteSpace: "nowrap",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        opacity: hidden ? 0 : 0.85,
        pointerEvents: hidden ? "none" : "auto",
        transition: "opacity 250ms ease",
      }}
    >
      ← Hub
    </CinematicHubLink>
  );
}
