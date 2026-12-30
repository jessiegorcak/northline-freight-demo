"use client";

import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { href: "#corridors", label: "Corridors" },
  { href: "#fleet", label: "Fleet Cutaway" },
  { href: "#quote", label: "Instant Quote" },
  { href: "#compliance", label: "Compliance" },
  { href: "#careers", label: "Drive With Us" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{ backgroundImage: "linear-gradient(to bottom, rgba(243,248,253," + (scrolled ? "0.94" : "0.86") + "), rgba(243,248,253," + (scrolled ? "0.94" : "0.62") + "))" }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#06080c]/85 backdrop-blur-xl border-b border-white/10 py-3"
          : "bg-gradient-to-b from-[#06080c]/80 to-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3 group" aria-label="Northline Freight Home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] transition-colors group-hover:border-[#e87a24]/60">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M4 18L10.5 6H14.5L8 18H4Z" fill="#0b2545" />
              <path d="M12.5 18L17 9.5H20L15.5 18H12.5Z" fill="#0b5cad" />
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

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-medium tracking-[0.12em] text-[#b4bfce] uppercase transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#22c55e] animate-pulse" />
            <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#c8d2df] uppercase">
              24/7 Dispatch · YVR
            </span>
          </div>
          <a
            href="#quote"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e87a24] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[#06080c] uppercase transition hover:bg-[#f58d3b]"
          >
            Instant Quote
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#06080c]/95 backdrop-blur-xl px-6 py-5">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium tracking-[0.1em] text-[#d6dee8] uppercase"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#quote"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#e87a24] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-[#06080c] uppercase"
            >
              Calculate Instant Rate
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
