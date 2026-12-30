"use client";

import { useEffect, useState } from "react";
import { CinematicHubLink } from "./CinematicHubLink";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled ? "rgba(6,8,12,0.94)" : "rgba(6,8,12,0.82)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: "1px solid rgba(255,255,255,0.10)",
        padding: scrolled ? "10px 0" : "14px 0",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <a href="#top" className="flex items-center gap-3 group" aria-label="Northline Freight Home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] transition-colors group-hover:border-[#e87a24]/60">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M4 18L10.5 6H14.5L8 18H4Z" fill="#f4f6f8" />
              <path d="M12.5 18L17 9.5H20L15.5 18H12.5Z" fill="#e87a24" />
            </svg>
          </span>
          <div className="leading-none">
            <span className="font-display block text-sm font-bold tracking-[0.18em] text-white uppercase">
              Northline
            </span>
            <span className="font-mono-tech block text-[10px] tracking-[0.22em] text-[#98a4b5] uppercase mt-0.5">
              Freight Systems
            </span>
          </div>
        </a>
        <CinematicHubLink
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            flexShrink: 0,
            minHeight: 40,
            padding: "6px 13px",
            borderRadius: 999,
            fontSize: 12,
            lineHeight: 1.2,
            fontWeight: 500,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            textDecoration: "none",
            color: "#f7f3eb", backgroundColor: "rgba(10,12,16,0.72)", border: "1px solid rgba(255,255,255,0.28)",
          }}
        />
      </div>
    </header>
  );
}
