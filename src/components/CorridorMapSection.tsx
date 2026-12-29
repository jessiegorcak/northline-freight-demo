"use client";

import { useEffect, useMemo, useState } from "react";
import { HUBS, getLiveShipments, type HubCode, type LiveShipment } from "@/lib/freight";
import { Search, Thermometer, Navigation, ShieldCheck, Clock, Radio } from "lucide-react";

interface CorridorLane {
  id: string;
  from: HubCode;
  to: HubCode;
  label: string;
  curveOffset: { dx: number; dy: number };
}

const LANES: CorridorLane[] = [
  { id: "YVR-SEA", from: "YVR", to: "SEA", label: "Vancouver ↔ Seattle", curveOffset: { dx: -4, dy: 0 } },
  { id: "YVR-YYC", from: "YVR", to: "YYC", label: "Vancouver ↔ Calgary", curveOffset: { dx: 0, dy: -6 } },
  { id: "YVR-LAX", from: "YVR", to: "LAX", label: "Vancouver ↔ Los Angeles", curveOffset: { dx: -9, dy: 2 } },
  { id: "YYC-SEA", from: "YYC", to: "SEA", label: "Calgary ↔ Seattle", curveOffset: { dx: 4, dy: 5 } },
  { id: "SEA-LAX", from: "SEA", to: "LAX", label: "Seattle ↔ Los Angeles", curveOffset: { dx: -4, dy: 2 } },
];

const LABEL_POS: Record<HubCode, string> = {
  YVR: "right-full mr-2 top-1/2 -translate-y-1/2",
  SEA: "left-full ml-2 top-1/2 -translate-y-1/2",
  YYC: "left-full ml-2 top-1/2 -translate-y-1/2",
  PDX: "right-full mr-2 top-1/2 -translate-y-1/2 hidden sm:block",
  SFO: "right-full mr-2 top-1/2 -translate-y-1/2 hidden sm:block",
  LAX: "left-full ml-2 top-1/2 -translate-y-1/2",
};

const FIXED_SSR_TS = 1767000000000;

function quadPoint(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
) {
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  };
}

export function CorridorMapSection() {
  const [shipments, setShipments] = useState<LiveShipment[]>(() => getLiveShipments(FIXED_SSR_TS));
  const [selectedId, setSelectedId] = useState<string>("SHP-101");
  const [laneFilter, setLaneFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchLive = async () => {
      try {
        const res = await fetch("/api/shipments", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { shipments?: LiveShipment[] };
        if (active && data.shipments?.length) {
          setShipments(data.shipments);
        }
      } catch {
        // Keep fallback telemetry
      }
    };
    fetchLive();
    const poll = window.setInterval(fetchLive, 15000);
    const anim = window.setInterval(() => setTick((t) => t + 1), 1200);
    return () => {
      active = false;
      window.clearInterval(poll);
      window.clearInterval(anim);
    };
  }, []);

  const filteredShipments = useMemo(() => {
    const q = search.trim().toUpperCase();
    return shipments.filter((s) => {
      const matchesLane =
        laneFilter === "ALL" ||
        s.laneId === laneFilter ||
        `${s.destination}-${s.origin}` === laneFilter;
      const matchesQuery =
        !q ||
        s.bol.toUpperCase().includes(q) ||
        s.unit.toUpperCase().includes(q) ||
        s.commodity.toUpperCase().includes(q) ||
        s.origin.includes(q) ||
        s.destination.includes(q);
      return matchesLane && matchesQuery;
    });
  }, [shipments, laneFilter, search]);

  const activeShipment =
    filteredShipments.find((s) => s.id === selectedId) ?? filteredShipments[0] ?? shipments[0];

  const getCurveControl = (from: HubCode, to: HubCode) => {
    const h1 = HUBS[from];
    const h2 = HUBS[to];
    const lane = LANES.find(
      (l) => (l.from === from && l.to === to) || (l.from === to && l.to === from)
    );
    const dx = lane?.curveOffset.dx ?? -4;
    const dy = lane?.curveOffset.dy ?? 0;
    return {
      cx: (h1.x + h2.x) / 2 + dx,
      cy: (h1.y + h2.y) / 2 + dy,
    };
  };

  return (
    <section id="corridors" className="scroll-mt-20 relative border-t border-white/10 bg-[#06080c] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#e87a24] uppercase mb-3">
              01 · Western North America Network
            </p>
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              LIVE CORRIDOR TELEMETRY.
            </h2>
            <p className="mt-4 text-base text-[#98a4b5]">
              Real-time satellite ELD tracking across our primary Vancouver–Seattle–Calgary–Los Angeles
              freight arteries, with automated PARS/PAPS border status and continuous reefer monitoring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "ALL", label: "All Lanes" },
              { id: "YVR-LAX", label: "YVR ↔ LAX" },
              { id: "YVR-YYC", label: "YVR ↔ YYC" },
              { id: "YVR-SEA", label: "YVR ↔ SEA" },
              { id: "YYC-SEA", label: "YYC ↔ SEA" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setLaneFilter(pill.id)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] uppercase transition ${
                  laneFilter === pill.id
                    ? "bg-[#e87a24] text-[#06080c] font-semibold"
                    : "border border-white/12 bg-white/[0.03] text-[#b4bfce] hover:border-white/30 hover:text-white"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Interactive rendered corridor map card */}
          <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0a0e16]">
            {/* Crisp HUD bar above map so it never overlaps Vancouver/Calgary pins */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#080c13] px-4 py-3">
              <div className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-[#22c55e] animate-pulse" />
                <span className="font-mono-tech text-[10px] tracking-[0.14em] text-white uppercase">
                  {filteredShipments.length} Active Units · Live Satellite ELD Feed
                </span>
              </div>
              <div className="font-mono-tech text-[10px] text-[#98a4b5]">
                <span className="text-[#e87a24] font-semibold">FAST</span> · Blaine 12m · Sweetgrass 9m
              </div>
            </div>

            <div className="relative flex-1 min-h-[300px] sm:min-h-[420px] w-full">
              <img
                src="/media/corridor-map.webp"
                alt="Dark topographic relief map of Western North America showing British Columbia, Alberta, Washington, Oregon, and California"
                loading="lazy"
                className="h-full w-full object-cover opacity-90"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#06080c]/70 via-transparent to-[#06080c]/50" />

              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-label="Animated Western North America freight lanes"
              >
                <defs>
                  <linearGradient id="laneAmber" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e87a24" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {LANES.map((lane) => {
                  const h1 = HUBS[lane.from];
                  const h2 = HUBS[lane.to];
                  const { cx, cy } = getCurveControl(lane.from, lane.to);
                  const isHighlighted =
                    laneFilter === "ALL" ||
                    laneFilter === lane.id ||
                    (activeShipment &&
                      ((activeShipment.origin === lane.from && activeShipment.destination === lane.to) ||
                        (activeShipment.origin === lane.to && activeShipment.destination === lane.from)));
                  const pathD = `M ${h1.x} ${h1.y} Q ${cx} ${cy} ${h2.x} ${h2.y}`;
                  return (
                    <g key={lane.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth={isHighlighted ? "0.45" : "0.25"}
                      />
                      {isHighlighted && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke="url(#laneAmber)"
                          strokeWidth="0.65"
                          strokeDasharray="2.2 2.2"
                          className="animate-lane-flow"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {(Object.keys(HUBS) as HubCode[]).map((code) => {
                const hub = HUBS[code];
                const isPrimary = ["YVR", "SEA", "YYC", "LAX"].includes(code);
                return (
                  <div
                    key={code}
                    style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <div
                      className={`rounded-full border ${
                        code === "YVR"
                          ? "h-3.5 w-3.5 border-[#e87a24] bg-[#e87a24]/30"
                          : isPrimary
                          ? "h-2.5 w-2.5 border-white/85 bg-[#06080c]"
                          : "h-2 w-2 border-white/50 bg-[#06080c]"
                      }`}
                    />
                    <div
                      className={`absolute whitespace-nowrap rounded bg-[#06080c]/90 px-1.5 py-0.5 font-mono-tech text-[9px] tracking-[0.12em] uppercase border border-white/12 ${
                        LABEL_POS[code]
                      } ${code === "YVR" ? "text-[#e87a24] font-semibold" : "text-[#d8e1ec]"}`}
                    >
                      {hub.city} {code === "YVR" ? "· HQ" : ""}
                    </div>
                  </div>
                );
              })}

              {filteredShipments.map((s, idx) => {
                const h1 = HUBS[s.origin];
                const h2 = HUBS[s.destination];
                const { cx, cy } = getCurveControl(s.origin, s.destination);
                const liveT = Math.min(0.95, (s.progress + (tick * 0.004 + idx * 0.01)) % 0.94);
                const pos = quadPoint(h1.x, h1.y, cx, cy, h2.x, h2.y, liveT);
                const selected = activeShipment?.id === s.id;

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    aria-label={`Inspect shipment ${s.bol} from ${s.origin} to ${s.destination}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
                  >
                    <span
                      className={`absolute inset-0 -m-2 rounded-full ${
                        selected ? "bg-[#e87a24]/50 animate-pulse-ring" : "bg-[#38bdf8]/35 animate-pulse-ring"
                      }`}
                    />
                    <span
                      className={`relative block h-3.5 w-3.5 rounded-full border-2 transition-transform ${
                        selected
                          ? "scale-125 border-white bg-[#e87a24] shadow-[0_0_16px_#e87a24]"
                          : "border-[#06080c] bg-[#38bdf8] group-hover:scale-125"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Bottom corridor metrics strip — balances left & right column heights cleanly */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/8 border-t border-white/10 bg-[#080c13]">
              {[
                { lane: "YVR ↔ LAX", stat: "1,278 mi · 31h" },
                { lane: "YVR ↔ YYC", stat: "605 mi · 14h" },
                { lane: "YVR ↔ SEA", stat: "145 mi · 3.5h" },
                { lane: "ON-TIME SLA", stat: "99.4% YTD" },
              ].map((m) => (
                <div key={m.lane} className="px-4 py-3">
                  <div className="font-mono-tech text-[10px] tracking-[0.12em] text-[#7f8ca0] uppercase">
                    {m.lane}
                  </div>
                  <div className="font-display text-sm font-bold text-white mt-0.5">{m.stat}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right telemetry & BOL lookup panel */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f8ca0]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Track BOL #, Unit, or Hub (e.g. NL-88412-YVR)"
                aria-label="Track shipment by BOL number, unit, or hub"
                className="w-full rounded-xl border border-white/12 bg-[#0c1017] py-3 pl-10 pr-4 text-sm text-white placeholder-[#7f8ca0] outline-none transition focus:border-[#e87a24]"
              />
            </div>

            {activeShipment && (
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[#e87a24] uppercase">
                      {activeShipment.bol}
                    </div>
                    <h3 className="font-display mt-1 text-xl font-bold text-white">
                      {HUBS[activeShipment.origin].city} → {HUBS[activeShipment.destination].city}
                    </h3>
                    <p className="font-mono-tech text-[11px] text-[#98a4b5] mt-0.5">
                      {activeShipment.unit}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#22c55e]/30 bg-[#22c55e]/15 px-2.5 py-1 font-mono-tech text-[10px] font-semibold tracking-[0.1em] text-[#4ade80]">
                    {activeShipment.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                    <div className="flex items-center gap-1.5 text-[#98a4b5] text-[10px] font-mono-tech uppercase">
                      <Thermometer className="h-3.5 w-3.5 text-[#38bdf8]" />
                      Cargo Temp
                    </div>
                    <div className="font-display mt-1 text-base font-bold text-white">
                      {activeShipment.tempCelsius !== null ? `${activeShipment.tempCelsius}°C` : "Ambient"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                    <div className="flex items-center gap-1.5 text-[#98a4b5] text-[10px] font-mono-tech uppercase">
                      <Navigation className="h-3.5 w-3.5 text-[#e87a24]" />
                      ELD Speed
                    </div>
                    <div className="font-display mt-1 text-base font-bold text-white">
                      {activeShipment.speedMph} mph
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                    <div className="flex items-center gap-1.5 text-[#98a4b5] text-[10px] font-mono-tech uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#22c55e]" />
                      Remaining
                    </div>
                    <div className="font-display mt-1 text-base font-bold text-white">
                      {activeShipment.distanceRemainingMiles} mi
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-white/8 pt-3.5 text-xs">
                  <div className="flex items-center justify-between text-[#b4bfce]">
                    <span>Commodity</span>
                    <span className="font-medium text-white">{activeShipment.commodity}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#b4bfce]">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#e87a24]" /> Customs EDI
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#e2e8f0]">
                      {activeShipment.customsCode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#b4bfce]">
                    <span>Projected Arrival</span>
                    <span className="font-medium text-white">{activeShipment.etaLabel}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {filteredShipments.map((s) => {
                const isSelected = activeShipment?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      isSelected
                        ? "border-[#e87a24]/60 bg-[#e87a24]/10"
                        : "border-white/8 bg-[#0c1017] hover:border-white/20"
                    }`}
                  >
                    <div>
                      <div className="font-mono-tech text-[11px] text-white font-medium">
                        {s.bol} · {s.origin} → {s.destination}
                      </div>
                      <div className="text-xs text-[#98a4b5] mt-0.5">{s.commodity}</div>
                    </div>
                    <div className="text-right font-mono-tech text-[10px]">
                      <div className="text-[#38bdf8]">
                        {s.tempCelsius !== null ? `${s.tempCelsius}°C` : "DRY/DECK"}
                      </div>
                      <div className="text-[#7f8ca0] mt-0.5">{s.distanceRemainingMiles} mi</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
