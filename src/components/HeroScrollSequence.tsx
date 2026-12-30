"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Radio, ShieldCheck, ChevronDown, Sunrise, Sun, Sunset, Moon } from "lucide-react";

type TimeOfDay = "morning" | "midday" | "dusk" | "night";

const TOD_ORDER: TimeOfDay[] = ["dusk", "morning", "midday", "night"];
const STORAGE_KEY = "northline-freight:time-of-day:v3";
const DESKTOP_FRAMES = 60;
const MOBILE_FRAMES = 48;

const TOD_META: Record<
  TimeOfDay,
  {
    label: string;
    clock: string;
    shift: string;
    still: string;
    alt: string;
    isDaylight: boolean;
  }
> = {
  morning: {
    label: "Morning",
    clock: "08:05 PST",
    shift: "ALPINE DAWN",
    still: "/media/hero-morning.webp",
    alt: "Northline Freight matte black semi-truck on a bright sunlit Rocky Mountain highway at morning",
    isDaylight: true,
  },
  midday: {
    label: "Midday",
    clock: "13:15 PST",
    shift: "HIGH-NOON RUN",
    still: "/media/hero-midday.webp",
    alt: "Northline Freight matte black semi-truck under clear blue high-noon mountain skies",
    isDaylight: true,
  },
  dusk: {
    label: "Dusk",
    clock: "17:42 PST",
    shift: "GOLDEN DUSK",
    still: "/media/hero-dusk.webp",
    alt: "Northline Freight matte black semi-truck on a Pacific Northwest mountain highway at dusk",
    isDaylight: false,
  },
  night: {
    label: "Night",
    clock: "22:18 PST",
    shift: "NIGHT SHIFT",
    still: "/media/hero-night.webp",
    alt: "Northline Freight matte black semi-truck running the mountain corridor at night",
    isDaylight: false,
  },
};

const TOD_ICONS = {
  morning: Sunrise,
  midday: Sun,
  dusk: Sunset,
  night: Moon,
};

function frameSrc(tier: "desktop" | "mobile", index: number, daylight = false) {
  const num = String(index).padStart(3, "0");
  // Bright midday-relit sequence for the Morning and Midday lighting modes;
  // the original dusk-to-night sequence stays for Dusk and Night.
  return `/sequences/${daylight ? "hero-day" : "hero"}/${tier}/frame_${num}.webp`;
}

export function HeroScrollSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const lastActualFrameRef = useRef(-1);
  const loadedFramesRef = useRef(0);
  const preloadedRef = useRef<Set<TimeOfDay>>(new Set(["dusk"]));
  const radioRefs = useRef<Record<TimeOfDay, HTMLButtonElement | null>>({
    morning: null,
    midday: null,
    dusk: null,
    night: null,
  });

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("midday");
  const [progress, setProgress] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as TimeOfDay | null;
      if (saved && TOD_ORDER.includes(saved)) setTimeOfDay(saved);
    } catch {
      // ignore
    }
  }, []);

  const preloadVariant = (id: TimeOfDay) => {
    if (preloadedRef.current.has(id)) return;
    preloadedRef.current.add(id);
    const img = new Image();
    img.decoding = "async";
    img.src = TOD_META[id].still;
  };

  useEffect(() => {
    const run = () => {
      TOD_ORDER.forEach((id) => {
        if (id !== timeOfDay) preloadVariant(id);
      });
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 2200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(run, 1400);
    return () => window.clearTimeout(t);
  }, [timeOfDay]);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const tier = isMobile ? "mobile" : "desktop";
    const total = isMobile ? MOBILE_FRAMES : DESKTOP_FRAMES;
    const daylight = timeOfDay === "morning" || timeOfDay === "midday";
    imagesRef.current = new Array(total).fill(null);
    loadedFramesRef.current = 0;
    lastActualFrameRef.current = -1;
    if (imagesRef.current.length !== total) {
      imagesRef.current = new Array(total).fill(null);
    }

    let cancelled = false;

    const drawFrame = (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let actualIdx = frameIndex;
      let img = imagesRef.current[frameIndex];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < total; offset++) {
          const prev = imagesRef.current[frameIndex - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            actualIdx = frameIndex - offset;
            break;
          }
          const next = imagesRef.current[frameIndex + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            actualIdx = frameIndex + offset;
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
      lastActualFrameRef.current = actualIdx;
      canvas.dataset.frame = String(actualIdx);
      canvas.dataset.targetFrame = String(frameIndex);
      canvas.dataset.loadedFrames = String(loadedFramesRef.current);
    };

    // Progressive concurrent preload of ALL frames immediately on mount (every lighting mode gets full scroll sequence)
    const order: number[] = [];
    for (let i = 0; i < total; i += 4) order.push(i);
    for (let i = 0; i < total; i++) {
      if (i % 4 !== 0) order.push(i);
    }

    let cursor = 0;
    const concurrency = isMobile ? 4 : 6;
    const loadNext = () => {
      if (cancelled || cursor >= order.length) return;
      const idx = order[cursor++];
      if (imagesRef.current[idx]) {
        loadNext();
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        loadedFramesRef.current += 1;
        if (idx === 0) {
          setCanvasReady(true);
          drawFrame(currentFrameRef.current);
        } else if (
          idx === currentFrameRef.current ||
          (idx <= currentFrameRef.current && idx > lastActualFrameRef.current)
        ) {
          drawFrame(currentFrameRef.current);
        } else if (canvasRef.current) {
          canvasRef.current.dataset.loadedFrames = String(loadedFramesRef.current);
        }
        loadNext();
      };
      img.onerror = () => {
        if (!cancelled) loadNext();
      };
      img.src = frameSrc(tier, idx + 1, daylight);
      imagesRef.current[idx] = img;
    };

    for (let c = 0; c < concurrency; c++) loadNext();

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
        if (target !== currentFrameRef.current || lastActualFrameRef.current !== target) {
          currentFrameRef.current = target;
          drawFrame(target);
        }
      });
    };

    const onResize = () => {
      lastActualFrameRef.current = -1;
      drawFrame(currentFrameRef.current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    onScroll();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [timeOfDay === "morning" || timeOfDay === "midday"]);

  const handleSelect = (next: TimeOfDay) => {
    setTimeOfDay(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % TOD_ORDER.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + TOD_ORDER.length) % TOD_ORDER.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TOD_ORDER.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = TOD_ORDER[nextIdx];
      handleSelect(target);
      radioRefs.current[target]?.focus();
    }
  };

  const meta = TOD_META[timeOfDay];
  const isDay = meta.isDaylight;
  const totalMinutes = Math.round(17 * 60 + 42 + progress * (4 * 60 + 36));
  const duskHours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const duskMins = String(totalMinutes % 60).padStart(2, "0");
  const displayClock = timeOfDay === "dusk" ? `${duskHours}:${duskMins} PST` : meta.clock;
  const isNightPhase = timeOfDay === "night" || (timeOfDay === "dusk" && progress > 0.52);

  return (
    <section
      id="top"
      ref={containerRef}
      className={`relative h-[240vh] w-full transition-colors duration-700 ${isDay ? "bg-[#dce7f2]" : "bg-[#06080c]"}`}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Camera-locked photoreal crossfade variants */}
        {TOD_ORDER.map((id) => {
          const item = TOD_META[id];
          const active = timeOfDay === id;
          const isInitial = id === "dusk";
          return (
            <img
              key={id}
              src={item.still}
              alt={item.alt}
              fetchPriority={isInitial ? "high" : "auto"}
              loading={isInitial || active ? "eager" : "lazy"}
              decoding="async"
              style={{ transform: `scale(${1 + progress * 0.06})` }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                active && !(id === "dusk" && canvasReady) ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          );
        })}

        {/* Scroll-scrubbed 60-frame highway sequence — active in ALL 4 lighting modes */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            opacity: !canvasReady
              ? 0
              : timeOfDay === "dusk"
                ? 1
                : Math.min(1, Math.max(0, (progress - 0.005) / 0.045)),
            filter:
              timeOfDay === "morning"
                ? "brightness(1.02) saturate(1.02) contrast(1.02)"
                : timeOfDay === "midday"
                  ? "none"
                  : timeOfDay === "night"
                    ? "brightness(0.62) contrast(1.18) saturate(0.9)"
                    : "none",
          }}
          className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-700 pointer-events-none"
        />

        {/* Adaptive scrims: keep bright sky and snow-capped peaks clear in daylight */}
        {isDay ? (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              background:
                "linear-gradient(90deg, rgba(6, 12, 20, 0.72) 0%, rgba(6, 12, 20, 0.36) 44%, rgba(6, 12, 20, 0.04) 76%, transparent 100%)",
            }}
          />
        ) : (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080c] via-[#06080c]/25 to-[#06080c]/55" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06080c]/82 via-[#06080c]/25 to-transparent" />
          </>
        )}

        {/* Content layer */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pt-24 pb-6 sm:px-8 sm:pt-28 sm:pb-10">
          {/* Top live telemetry bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-md transition-colors ${
                isDay
                  ? "border-slate-900/15 bg-white/80 text-slate-900 shadow-sm"
                  : "border-white/15 bg-[#06080c]/65 text-[#e2e8f0]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#7cc4f5]" />
              <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase">
                C-TPAT Tier 3 · USDOT #3847291 · BC NSC · IFTA
              </span>
            </div>

            <div
              className={`flex items-center gap-2 sm:gap-3 rounded-full border px-3 sm:px-4 py-1.5 backdrop-blur-md font-mono-tech text-[10px] sm:text-[11px] transition-colors ${
                isDay
                  ? "border-slate-900/15 bg-white/80 text-slate-700 shadow-sm"
                  : "border-white/10 bg-[#06080c]/65 text-[#b4bfce]"
              }`}
            >
              <Radio className="h-3.5 w-3.5 text-[#16a34a]" />
              <span>COQUIHALLA / I-5 CORRIDOR</span>
              <span className="opacity-30">|</span>
              <span className={`font-semibold ${isDay ? "text-slate-950" : "text-white"}`}>{displayClock}</span>
              <span className="text-[#7cc4f5] font-semibold">
                {timeOfDay === "dusk" && isNightPhase ? "NIGHT SHIFT" : meta.shift}
              </span>
            </div>
          </div>

          {/* Main hero copy */}
          <div className="max-w-3xl">
            <div
              className={`transition-all duration-500 ${
                isNightPhase ? "opacity-0 -translate-y-4 pointer-events-none absolute" : "opacity-100 translate-y-0"
              }`}
            >
              <p className="font-mono-tech text-xs tracking-[0.22em] text-[#9fd3fb] uppercase mb-4 drop-shadow">
                Metro Vancouver · Pacific Northwest · Western Corridor
              </p>
              <h1 className="font-display text-4xl font-bold leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]">
                CROSS-BORDER FREIGHT.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#f1f5f9] to-[#7cc4f5]">
                  ENGINEERED FOR ZERO DELAY.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e2e8f0] sm:text-lg drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
                Dedicated 53&apos; multi-temp reefer, air-ride dry van, and step-deck capacity linking
                Vancouver, Seattle, Calgary, and Los Angeles with FAST-lane customs pre-clearance.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#quote"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0b6fd1] px-6 py-3.5 text-xs font-bold tracking-[0.12em] text-white uppercase transition hover:bg-[#0a5cb0] shadow-lg"
                >
                  Calculate Instant Rate
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#corridors"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#06080c]/45 px-6 py-3.5 text-xs font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md transition hover:border-white/60 hover:bg-[#06080c]/65"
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
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#7cc4f5]">14 min</div>
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] text-[#98a4b5] uppercase mt-1">
                    Avg FAST Crossing
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar: 4-way Time-of-Day Switcher + scroll telemetry */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="radiogroup"
              aria-label="Corridor time of day"
              className={`grid grid-cols-4 sm:inline-flex w-full sm:w-auto items-center gap-1 rounded-2xl sm:rounded-full border p-1 backdrop-blur-md transition-colors ${
                isDay
                  ? "border-slate-900/15 bg-white/85 shadow-md"
                  : "border-white/15 bg-[#06080c]/75"
              }`}
            >
              {TOD_ORDER.map((id, idx) => {
                const Icon = TOD_ICONS[id];
                const active = timeOfDay === id;
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      radioRefs.current[id] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => handleSelect(id)}
                    onMouseEnter={() => preloadVariant(id)}
                    onFocus={() => preloadVariant(id)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1 sm:gap-1.5 rounded-xl sm:rounded-full px-1.5 sm:px-3.5 py-2 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.1em] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7cc4f5] ${
                      active
                        ? "bg-[#0b6fd1] text-white font-bold shadow-sm"
                        : isDay
                          ? "text-slate-700 hover:text-slate-950 hover:bg-slate-900/5"
                          : "text-[#b4bfce] hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{TOD_META[id].label}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-5">
              <div className={`flex items-center gap-2 ${isDay ? "text-white drop-shadow" : "text-[#98a4b5]"}`}>
                <ChevronDown className="h-4 w-4 animate-bounce text-[#7cc4f5]" />
                <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                  {timeOfDay === "dusk" ? "Scroll to scrub dusk → night" : "Scroll to explore corridor"}
                </span>
              </div>

              <div className="w-36">
                <div className="flex justify-between font-mono-tech text-[10px] text-white/85 mb-1 drop-shadow">
                  <span>CORRIDOR</span>
                  <span>{Math.round(progress * 100)}%</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0b6fd1] to-[#7cc4f5] transition-[width] duration-75"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
