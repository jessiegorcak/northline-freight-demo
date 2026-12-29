"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Snowflake, Layers, Cpu, Gauge } from "lucide-react";
import type { EquipmentType } from "@/lib/freight";

const DESKTOP_FRAMES = 60;
const MOBILE_FRAMES = 48;

function frameSrc(tier: "desktop" | "mobile", index: number) {
  const num = String(index).padStart(3, "0");
  return `/sequences/reefer/${tier}/frame_${num}.webp`;
}

const CUTAWAY_STAGES = [
  {
    id: "shell",
    range: [0, 0.25],
    icon: Layers,
    label: "01 · Composite Aero Shell",
    title: "Satin Aluminum & Flush Side Skirts",
    detail: "Low-drag aerodynamic fairing reduces mountain-pass fuel burn by 9.4% while protecting cross-border seals.",
  },
  {
    id: "core",
    range: [0.25, 0.55],
    icon: Snowflake,
    label: "02 · R-28 Insulated Core",
    title: "High-Density Polyurethane Thermal Envelope",
    detail: "Seamless foamed-in-place walls eliminate thermal bridging across +42°C California summers and -30°C Alberta winters.",
  },
  {
    id: "airflow",
    range: [0.55, 0.82],
    icon: Gauge,
    label: "03 · Dual-Zone Cold Airflow",
    title: "Overhead Chute + Ribbed Stainless T-Floor",
    detail: "Continuous laminar cold-air circulation maintains ±0.2°C uniformity from nose to rear doors for biopharma and fresh seafood.",
  },
  {
    id: "telemetry",
    range: [0.82, 1.01],
    icon: Cpu,
    label: "04 · Satellite Cold-Chain Telemetry",
    title: "Live Multi-Probe FDA / CFIA Audit Trail",
    detail: "Automated 60-second satellite temperature logs with instant shipper portal alerts and door-seal tamper sensors.",
  },
];

const FLEET_CARDS: {
  id: EquipmentType;
  name: string;
  tagline: string;
  image: string;
  specs: string[];
}[] = [
  {
    id: "reefer",
    name: "53' Multi-Temp Reefer",
    tagline: "Biopharma, produce, and frozen Pacific seafood.",
    image: "/media/reefer-closed.webp",
    specs: ["-25°C to +25°C Dual-Zone", "44,000 lb Payload", "Live Satellite Temp Logs"],
  },
  {
    id: "dry-van",
    name: "53' Air-Ride Dry Van",
    tagline: "High-value aerospace, retail, and CPG palletized freight.",
    image: "/media/fleet-dry-van.webp",
    specs: ["Air-Ride Logistic Posts", "45,000 lb Payload", "C-TPAT High-Security Seals"],
  },
  {
    id: "flatbed",
    name: "53' Step-Deck Flatbed",
    tagline: "Industrial switchgear, timber, and over-dimensional machinery.",
    image: "/media/fleet-flatbed.webp",
    specs: ["48,000 lb Heavy-Spec", "Full Chain & Tarp Kit", "Permitted BC–CA Heavy Haul"],
  },
];

export function FleetCutawaySection({
  onSelectEquipment,
}: {
  onSelectEquipment?: (equipment: EquipmentType) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const effectiveProgress = manualOverride !== null ? manualOverride : progress;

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

    // Lazy-load frames when section approaches viewport
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          [0, Math.floor(total * 0.33), Math.floor(total * 0.66), total - 1].forEach(loadIndex);
          window.setTimeout(() => {
            for (let i = 0; i < total; i++) loadIndex(i);
          }, 150);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    if (containerRef.current) observer.observe(containerRef.current);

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
        setManualOverride(null);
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

    return () => {
      cancelled = true;
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Re-draw if user drags manual cutaway scrubber
  useEffect(() => {
    if (manualOverride === null) return;
    const total = window.innerWidth < 768 ? MOBILE_FRAMES : DESKTOP_FRAMES;
    const target = Math.min(total - 1, Math.floor(manualOverride * (total - 1)));
    currentFrameRef.current = target;
    const canvas = canvasRef.current;
    const img = imagesRef.current[target];
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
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
  }, [manualOverride]);

  const activeStage =
    CUTAWAY_STAGES.find(
      (s) => effectiveProgress >= s.range[0] && effectiveProgress < s.range[1]
    ) ?? CUTAWAY_STAGES[CUTAWAY_STAGES.length - 1];

  return (
    <section id="fleet" className="relative border-t border-white/10 bg-[#06080c]">
      {/* Scroll-scrubbed Reefer Cutaway */}
      <div ref={containerRef} className="relative h-[220vh] w-full">
        <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#06080c] px-5 pt-24 pb-8 sm:px-8">
          <div className="mx-auto w-full max-w-7xl flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between z-10">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.22em] text-[#38bdf8] uppercase mb-2">
                02 · Cold-Chain Architecture
              </p>
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                53&apos; REEFER CUTAWAY.
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[11px] text-[#98a4b5] uppercase">
                X-Ray Reveal
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(effectiveProgress * 100)}
                onChange={(e) => setManualOverride(Number(e.target.value) / 100)}
                aria-label="Scrub 53-foot reefer trailer cutaway"
                className="w-36 accent-[#38bdf8] cursor-pointer"
              />
              <span className="font-mono-tech text-xs text-white w-9 text-right">
                {Math.round(effectiveProgress * 100)}%
              </span>
            </div>
          </div>

          {/* Center cutaway studio stage */}
          <div className="relative mx-auto my-4 w-full max-w-6xl flex-1 min-h-[260px] overflow-hidden rounded-2xl border border-white/10 bg-[#090c12]">
            <img
              src="/media/reefer-closed.webp"
              alt="53-foot brushed aluminum refrigerated semi-trailer in dark architectural studio"
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                canvasReady ? "opacity-0" : "opacity-100"
              }`}
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080c]/90 via-transparent to-[#06080c]/20" />

            {/* Live stage callout overlay */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:max-w-md glass-panel rounded-xl p-4 sm:p-5">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.16em] text-[#38bdf8] uppercase">
                <activeStage.icon className="h-3.5 w-3.5" />
                {activeStage.label}
              </div>
              <h3 className="font-display mt-1.5 text-lg font-bold text-white sm:text-xl">
                {activeStage.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#b4bfce] sm:text-sm">
                {activeStage.detail}
              </p>
            </div>
          </div>

          {/* 4-stage quick jump buttons */}
          <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-2 sm:grid-cols-4 z-10">
            {CUTAWAY_STAGES.map((stage) => {
              const isActive = activeStage.id === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setManualOverride(stage.range[0] + 0.08)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    isActive
                      ? "border-[#38bdf8]/60 bg-[#38bdf8]/10 text-white"
                      : "border-white/8 bg-white/[0.02] text-[#98a4b5] hover:border-white/20 hover:text-white"
                  }`}
                >
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] uppercase">
                    {stage.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Complete Fleet Equipment Showcase */}
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#e87a24] uppercase mb-2">
              Modern Late-Model Fleet · Average Age 2.1 Years
            </p>
            <h3 className="font-display text-2xl font-bold text-white sm:text-4xl">
              DEDICATED EQUIPMENT LINEUP
            </h3>
          </div>
          <p className="text-sm text-[#98a4b5] max-w-md">
            Every tractor and trailer is company-owned, satellite-monitored, and maintained in-house at our Surrey inspection facility.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {FLEET_CARDS.map((card) => (
            <div
              key={card.id}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0c1017] transition hover:border-white/25"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#070a10]">
                <img
                  src={card.image}
                  alt={card.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h4 className="font-display text-xl font-bold text-white">{card.name}</h4>
                <p className="mt-1.5 text-sm text-[#98a4b5]">{card.tagline}</p>
                <ul className="mt-4 space-y-1.5 border-t border-white/8 pt-4 font-mono-tech text-[11px] text-[#cbd5e1]">
                  {card.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#e87a24]" />
                      {spec}
                    </li>
                  ))}
                </ul>
                <a
                  href="#quote"
                  onClick={() => onSelectEquipment?.(card.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-[#e87a24] uppercase transition hover:text-[#f58d3b]"
                >
                  Quote This Equipment
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
