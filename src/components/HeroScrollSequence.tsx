"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Radio, ShieldCheck, ChevronDown } from "lucide-react";

const DESKTOP_FRAMES = 60;
const MOBILE_FRAMES = 48;

function frameSrc(tier: "desktop" | "mobile", index: number) {
  const num = String(index).padStart(3, "0");
  return `/sequences/hero/${tier}/frame_${num}.webp`;
}

export function HeroScrollSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const tier = isMobile ? "mobile" : "desktop";
    const total = isMobile ? MOBILE_FRAMES : DESKTOP_FRAMES;
    imagesRef.current = new Array(total).fill(null);

    let cancelled = false;

    const drawFrame = (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Find nearest loaded frame if exact one is still loading
      let img = imagesRef.current[frameIndex];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < total; offset++) {
          const prev = imagesRef.current[frameIndex - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = imagesRef.current[frameIndex + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw === 0 || ch === 0) return;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = cw / ch;
      let drawW = cw;
      let drawH = ch;
      let offsetX = 0;
      let offsetY = 0;

      if (canvasRatio > imgRatio) {
        drawH = cw / imgRatio;
        offsetY = (ch - drawH) / 2;
      } else {
        drawW = ch * imgRatio;
        offsetX = (cw - drawW) / 2;
      }

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    const loadIndex = (idx: number) => {
      if (cancelled || idx < 0 || idx >= total || imagesRef.current[idx]) return;
      const img = new Image();
      img.decoding = "async";
      img.src = frameSrc(tier, idx + 1);
      img.onload = () => {
        if (cancelled) return;
        if (idx === 0) {
          setCanvasReady(true);
          drawFrame(currentFrameRef.current);
        } else if (idx === currentFrameRef.current) {
          drawFrame(idx);
        }
      };
      imagesRef.current[idx] = img;
    };

    // Priority keyframes first for instant responsiveness, then progressive fill
    const priorityIndices = [0, Math.floor(total * 0.25), Math.floor(total * 0.5), Math.floor(total * 0.75), total - 1];
    priorityIndices.forEach(loadIndex);

    const idleTimer = window.setTimeout(() => {
      for (let i = 0; i < total; i++) {
        loadIndex(i);
      }
    }, 180);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
        setProgress(raw);
        const target = Math.min(total - 1, Math.floor(raw * (total - 1)));
        if (target !== currentFrameRef.current) {
          currentFrameRef.current = target;
          drawFrame(target);
        }
      });
    };

    const onResize = () => drawFrame(currentFrameRef.current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    onScroll();

    return () => {
      cancelled = true;
      window.clearTimeout(idleTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Simulated clock advancing from dusk (17:42 PST) to night (22:18 PST)
  const totalMinutes = Math.round(17 * 60 + 42 + progress * (4 * 60 + 36));
  const hours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const mins = String(totalMinutes % 60).padStart(2, "0");
  const isNightPhase = progress > 0.52;

  return (
    <section id="top" ref={containerRef} className="relative h-[240vh] w-full bg-[#06080c]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* High-priority LCP poster image before canvas frames take over */}
        <img
          src="/media/hero-dusk.webp"
          alt="Northline Freight unbranded matte black Class 8 sleeper truck on a Pacific Northwest mountain highway at dusk"
          fetchPriority="high"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            canvasReady ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Scroll-scrubbed photoreal frame sequence */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Editorial cinematic scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080c] via-[#06080c]/30 to-[#06080c]/60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06080c]/85 via-[#06080c]/25 to-transparent" />

        {/* Content layer */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pt-24 pb-8 sm:px-8 sm:pt-28 sm:pb-12">
          {/* Top live telemetry bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#06080c]/65 px-3.5 py-1.5 backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-[#e87a24]" />
              <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#e2e8f0] uppercase">
                C-TPAT Tier 3 · USDOT #3847291 · BC NSC · IFTA
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-3 rounded-full border border-white/10 bg-[#06080c]/65 px-4 py-1.5 backdrop-blur-md font-mono-tech text-[11px] text-[#b4bfce]">
              <Radio className="h-3.5 w-3.5 text-[#22c55e]" />
              <span>COQUIHALLA / I-5 CORRIDOR</span>
              <span className="text-white/30">|</span>
              <span className="text-white font-semibold">{hours}:{mins} PST</span>
              <span className="text-[#e87a24]">{isNightPhase ? "NIGHT SHIFT" : "GOLDEN DUSK"}</span>
            </div>
          </div>

          {/* Main hero copy transitions cleanly between dusk intro and night telemetry */}
          <div className="max-w-3xl">
            <div
              className={`transition-all duration-500 ${
                isNightPhase ? "opacity-0 -translate-y-4 pointer-events-none absolute" : "opacity-100 translate-y-0"
              }`}
            >
              <p className="font-mono-tech text-xs tracking-[0.22em] text-[#e87a24] uppercase mb-4">
                Metro Vancouver · Pacific Northwest · Western Corridor
              </p>
              <h1 className="font-display text-4xl font-bold leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
                CROSS-BORDER FREIGHT.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#e6ecf5] to-[#e87a24]">
                  ENGINEERED FOR ZERO DELAY.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#c3cedd] sm:text-lg">
                Dedicated 53&apos; multi-temp reefer, air-ride dry van, and step-deck capacity linking
                Vancouver, Seattle, Calgary, and Los Angeles with FAST-lane customs pre-clearance.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#quote"
                  className="inline-flex items-center gap-2 rounded-full bg-[#e87a24] px-6 py-3.5 text-xs font-bold tracking-[0.12em] text-[#06080c] uppercase transition hover:bg-[#f58d3b]"
                >
                  Calculate Instant Rate
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#corridors"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-6 py-3.5 text-xs font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md transition hover:border-white/40 hover:bg-white/[0.12]"
                >
                  Live Corridor Map
                </a>
              </div>
            </div>

            <div
              className={`transition-all duration-500 ${
                isNightPhase ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none absolute"
              }`}
            >
              <p className="font-mono-tech text-xs tracking-[0.22em] text-[#38bdf8] uppercase mb-4">
                24/7 Continuous Team Operations · Satellite ELD
              </p>
              <h2 className="font-display text-3xl font-bold leading-[1.02] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
                DUSK TO DAWN.
                <br />
                EVERY BORDER PRE-CLEARED.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#c3cedd]">
                While regional carriers park at midnight, our C-TPAT Tier 3 team units run non-stop
                across Pacific Highway and Sweetgrass with live PARS/PAPS EDI and -25°C thermal telemetry.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 max-w-lg">
                <div className="glass-panel rounded-xl p-3.5">
                  <div className="font-display text-xl sm:text-2xl font-bold text-white">99.4%</div>
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] text-[#98a4b5] uppercase mt-1">
                    On-Time Cross-Border
                  </div>
                </div>
                <div className="glass-panel rounded-xl p-3.5">
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#38bdf8]">±0.2°C</div>
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] text-[#98a4b5] uppercase mt-1">
                    Thermal Stability
                  </div>
                </div>
                <div className="glass-panel rounded-xl p-3.5">
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#e87a24]">14 min</div>
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] text-[#98a4b5] uppercase mt-1">
                    Avg FAST Crossing
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom scroll cue & progress bar */}
          <div className="flex items-end justify-between gap-6">
            <div className="flex items-center gap-2 text-[#98a4b5]">
              <ChevronDown className="h-4 w-4 animate-bounce text-[#e87a24]" />
              <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                Scroll to scrub dusk → night corridor
              </span>
            </div>

            <div className="w-40 sm:w-56">
              <div className="flex justify-between font-mono-tech text-[10px] text-[#98a4b5] mb-1.5">
                <span>DUSK</span>
                <span>{Math.round(progress * 100)}%</span>
                <span>NIGHT</span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#e87a24] to-[#38bdf8] transition-[width] duration-75"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
