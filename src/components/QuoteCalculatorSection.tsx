"use client";

import { useMemo, useState, useEffect } from "react";
import {
  HUBS,
  EQUIPMENT_SPECS,
  calculateFreightQuote,
  type EquipmentType,
  type HubCode,
} from "@/lib/freight";
import { ArrowRight, CheckCircle2, ShieldCheck, Truck, FileText, Loader2 } from "lucide-react";

const HUB_LIST = Object.values(HUBS);
const EQUIPMENT_LIST = Object.values(EQUIPMENT_SPECS);

export function QuoteCalculatorSection({
  selectedEquipment,
}: {
  selectedEquipment?: EquipmentType;
}) {
  const [origin, setOrigin] = useState<HubCode>("YVR");
  const [destination, setDestination] = useState<HubCode>("LAX");
  const [equipment, setEquipment] = useState<EquipmentType>("reefer");
  const [weightLbs, setWeightLbs] = useState<number>(36000);
  const [commodity, setCommodity] = useState("Temperature-Controlled Cold Chain");
  const [pickupDate, setPickupDate] = useState("2027-01-05");

  const [contactName, setContactName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    id: string;
    total: number;
    emailDispatched: boolean;
  } | null>(null);

  useEffect(() => {
    if (selectedEquipment) setEquipment(selectedEquipment);
  }, [selectedEquipment]);

  const calc = useMemo(
    () =>
      calculateFreightQuote({
        origin,
        destination,
        equipment,
        weightLbs,
      }),
    [origin, destination, equipment, weightLbs]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin,
          destination,
          equipment,
          weightLbs,
          commodity,
          pickupDate,
          contactName,
          company,
          email,
          phone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please verify all fields and try again.");
      } else {
        setReceipt({
          id: data.id,
          total: data.quote?.estimatedTotalUsd ?? calc.estimatedTotalUsd,
          emailDispatched: Boolean(data.emailDispatched),
        });
      }
    } catch {
      setError("Network error submitting quote. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="quote" className="relative border-t border-white/10 bg-[#080b11] py-24 sm:py-32 editorial-grid">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs tracking-[0.22em] text-[#e87a24] uppercase mb-3">
            03 · Instant Lane Pricing & Dispatch Lock
          </p>
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            FREIGHT QUOTE CALCULATOR.
          </h2>
          <p className="mt-4 text-base text-[#98a4b5]">
            Configure your origin, destination, equipment, and payload weight for an immediate
            cross-border estimate including FAST customs EDI and fuel index.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-origin" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-2">
                  Origin Hub
                </label>
                <select
                  id="quote-origin"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value as HubCode)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                >
                  {HUB_LIST.map((h) => (
                    <option key={h.code} value={h.code}>
                      {h.city}, {h.region} ({h.country})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quote-dest" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-2">
                  Destination Hub
                </label>
                <select
                  id="quote-dest"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value as HubCode)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                >
                  {HUB_LIST.map((h) => (
                    <option key={h.code} value={h.code}>
                      {h.city}, {h.region} ({h.country})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-2.5">
                Equipment Class
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {EQUIPMENT_LIST.map((eq) => {
                  const active = equipment === eq.id;
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => setEquipment(eq.id)}
                      className={`rounded-xl border px-3.5 py-3 text-left transition ${
                        active
                          ? "border-[#e87a24] bg-[#e87a24]/12 text-white"
                          : "border-white/10 bg-[#06080c]/70 text-[#98a4b5] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <div className="text-xs font-semibold">{eq.shortLabel}</div>
                      <div className="font-mono-tech text-[10px] text-[#7f8ca0] mt-0.5">
                        {eq.tempControl}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="quote-weight" className="font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase">
                  Cargo Weight
                </label>
                <span className="font-mono-tech text-sm font-semibold text-white">
                  {weightLbs.toLocaleString()} lbs{" "}
                  <span className="text-xs text-[#7f8ca0]">
                    ({Math.round(weightLbs * 0.453592).toLocaleString()} kg)
                  </span>
                </span>
              </div>
              <input
                id="quote-weight"
                type="range"
                min={2000}
                max={48000}
                step={500}
                value={weightLbs}
                onChange={(e) => setWeightLbs(Number(e.target.value))}
                className="w-full accent-[#e87a24] cursor-pointer"
              />
              <div className="flex justify-between font-mono-tech text-[10px] text-[#7f8ca0] mt-1">
                <span>2,000 lbs</span>
                <span>24,000 lbs</span>
                <span>48,000 lbs (Max)</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-commodity" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-2">
                  Commodity
                </label>
                <input
                  id="quote-commodity"
                  type="text"
                  required
                  value={commodity}
                  onChange={(e) => setCommodity(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                />
              </div>
              <div>
                <label htmlFor="quote-date" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-2">
                  Target Pickup Date
                </label>
                <input
                  id="quote-date"
                  type="date"
                  required
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#e87a24] uppercase mb-4">
                Lock Rate & Dispatch Confirmation
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  aria-label="Your Full Name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
                <input
                  type="text"
                  required
                  placeholder="Company / Shipper Name *"
                  aria-label="Company Name"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
                <input
                  type="email"
                  required
                  placeholder="Work Email *"
                  aria-label="Work Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Direct Phone *"
                  aria-label="Direct Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Temperature setpoint, dock appointment, or customs broker notes (optional)"
                aria-label="Special instructions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-4 w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {receipt ? (
              <div className="rounded-xl border border-[#22c55e]/40 bg-[#22c55e]/10 p-5">
                <div className="flex items-center gap-2 text-[#4ade80] font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Rate Locked — Reference {receipt.id}
                </div>
                <p className="mt-2 text-sm text-[#d6e4dc]">
                  Your estimated lane quote of{" "}
                  <strong className="text-white">${receipt.total.toLocaleString()} USD</strong> has
                  been stored with Surrey Dispatch.{" "}
                  {receipt.emailDispatched
                    ? "Confirmation email dispatched."
                    : "A dispatch coordinator will confirm equipment within 15 minutes."}
                </p>
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#e87a24] px-6 py-4 text-xs font-bold tracking-[0.14em] text-[#06080c] uppercase transition hover:bg-[#f58d3b] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Locking Rate With Dispatch...
                  </>
                ) : (
                  <>
                    Lock Instant Quote & Request Capacity
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            )}
          </form>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="glass-panel rounded-2xl p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#e87a24] uppercase">
                    Live Estimate Breakdown
                  </span>
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#cbd5e1]">
                    USD · ALL-IN
                  </span>
                </div>

                <div className="mt-5">
                  <div className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
                    ${calc.estimatedTotalUsd.toLocaleString()}
                    <span className="text-lg font-normal text-[#98a4b5] ml-2">USD</span>
                  </div>
                  <p className="font-mono-tech text-xs text-[#98a4b5] mt-1.5">
                    Market band: ${calc.estimatedLowUsd.toLocaleString()} – $
                    {calc.estimatedHighUsd.toLocaleString()} USD
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/8 bg-[#06080c]/70 p-3.5">
                    <div className="font-mono-tech text-[10px] text-[#7f8ca0] uppercase">
                      Lane Distance
                    </div>
                    <div className="font-display mt-1 text-lg font-bold text-white">
                      {calc.distanceMiles.toLocaleString()} mi
                    </div>
                    <div className="font-mono-tech text-[10px] text-[#98a4b5]">
                      {calc.distanceKm.toLocaleString()} km
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-[#06080c]/70 p-3.5">
                    <div className="font-mono-tech text-[10px] text-[#7f8ca0] uppercase">
                      Est. Transit
                    </div>
                    <div className="font-display mt-1 text-lg font-bold text-white">
                      {calc.transitHoursMin}–{calc.transitHoursMax} hrs
                    </div>
                    <div className="font-mono-tech text-[10px] text-[#38bdf8]">
                      {calc.crossBorder ? "FAST Cross-Border" : "Direct Domestic"}
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
                  <div className="flex justify-between text-[#b4bfce]">
                    <span>Base Linehaul ({calc.equipment.shortLabel})</span>
                    <span className="font-mono-tech text-white">
                      ${calc.linehaulUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#b4bfce]">
                    <span>Fuel Index Surcharge (16.5%)</span>
                    <span className="font-mono-tech text-white">
                      ${calc.fuelSurchargeUsd.toLocaleString()}
                    </span>
                  </div>
                  {calc.crossBorder && (
                    <div className="flex justify-between text-[#b4bfce]">
                      <span>PARS / PAPS Border EDI Clearance</span>
                      <span className="font-mono-tech text-white">
                        ${calc.borderClearanceUsd.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {calc.heavyWeightFeeUsd > 0 && (
                    <div className="flex justify-between text-[#b4bfce]">
                      <span>Heavy-Spec Payload (&gt;40k lbs)</span>
                      <span className="font-mono-tech text-white">
                        ${calc.heavyWeightFeeUsd.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                {calc.borderPort && (
                  <div className="flex items-start gap-2.5 text-xs text-[#cbd5e1]">
                    <ShieldCheck className="h-4 w-4 text-[#e87a24] shrink-0 mt-0.5" />
                    <span>
                      Routed via <strong className="text-white">{calc.borderPort}</strong> under
                      C-TPAT Tier 3 &amp; PIP authority.
                    </span>
                  </div>
                )}
                <div className="flex items-start gap-2.5 text-xs text-[#98a4b5]">
                  <Truck className="h-4 w-4 text-[#38bdf8] shrink-0 mt-0.5" />
                  <span>Includes satellite ELD share link and live reefer audit PDF upon POD.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-[#98a4b5]">
                  <FileText className="h-4 w-4 text-[#22c55e] shrink-0 mt-0.5" />
                  <span>$5,000,000 auto liability &amp; $500,000 cargo coverage included.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
