"use client";

import { useState } from "react";
import { CheckCircle2, ArrowRight, Loader2, Shield, DollarSign, Truck, Calendar } from "lucide-react";

const ENDORSEMENT_OPTIONS = [
  "FAST Approved Card",
  "Hazmat / TDG Certified",
  "Multi-Temp Reefer Experience",
  "Mountain / Winter Chains",
];

const PERKS = [
  { icon: DollarSign, title: "$0.74–$0.88 CPM", sub: "Paid border waits, layovers & clean DOT bonuses" },
  { icon: Truck, title: "2025–2026 Sleepers", sub: "Assigned late-model tractors, APU, inverter & fridge" },
  { icon: Calendar, title: "Predictable Home Time", sub: "Dedicated West Coast & Calgary lanes, no slip-seating" },
  { icon: Shield, title: "Full Benefits + RRSP", sub: "Extended medical, dental, and 4% retirement match" },
];

export function DriverRecruitingSection() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseClass, setLicenseClass] = useState("BC Class 1 (MELT)");
  const [yearsExperience, setYearsExperience] = useState(4);
  const [endorsements, setEndorsements] = useState<string[]>(["FAST Approved Card"]);
  const [preferredDivision, setPreferredDivision] = useState("Cross-Border West Coast (YVR–LAX)");
  const [cleanAbstract, setCleanAbstract] = useState(true);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ id: string; emailDispatched: boolean } | null>(null);

  const toggleEndorsement = (item: string) => {
    setEndorsements((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          licenseClass,
          yearsExperience,
          endorsements,
          preferredDivision,
          cleanAbstract,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your application details.");
      } else {
        setReceipt({ id: data.id, emailDispatched: Boolean(data.emailDispatched) });
      }
    } catch {
      setError("Network error submitting application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="careers" className="relative border-t border-white/10 bg-[#080b11] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.22em] text-[#e87a24] uppercase mb-3">
                05 · Professional Class 1 / CDL-A Careers
              </p>
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                DRIVE FOR NORTHLINE.
              </h2>
              <p className="mt-4 text-base text-[#98a4b5]">
                We hire career professionals who take pride in clean inspections, modern equipment,
                and respect from dispatch. Solo and team cross-border openings based out of Surrey, BC.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0c1017]">
              <img
                src="/media/driver-cab.webp"
                alt="Inside a modern Northline Freight Class 8 sleeper cab cockpit overlooking a mountain highway at twilight"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {PERKS.map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-xl border border-white/10 bg-[#0c1017] p-4"
                >
                  <perk.icon className="h-4 w-4 text-[#e87a24]" />
                  <div className="font-display mt-2 text-base font-bold text-white">
                    {perk.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#98a4b5]">{perk.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 glass-panel rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div>
              <h3 className="font-display text-2xl font-bold text-white">
                2-Minute Driver Application
              </h3>
              <p className="mt-1 text-sm text-[#98a4b5]">
                Reviewed directly by our Safety &amp; Fleet Director within 24 hours.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="drv-name" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-1.5">
                  Full Name *
                </label>
                <input
                  id="drv-name"
                  type="text"
                  required
                  placeholder="Jordan Vance"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
              </div>

              <div>
                <label htmlFor="drv-email" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-1.5">
                  Email *
                </label>
                <input
                  id="drv-email"
                  type="email"
                  required
                  placeholder="driver@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
              </div>

              <div>
                <label htmlFor="drv-phone" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-1.5">
                  Mobile Phone *
                </label>
                <input
                  id="drv-phone"
                  type="tel"
                  required
                  placeholder="(604) 555-0194"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
                />
              </div>

              <div>
                <label htmlFor="drv-license" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-1.5">
                  Commercial License
                </label>
                <select
                  id="drv-license"
                  value={licenseClass}
                  onChange={(e) => setLicenseClass(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                >
                  <option>BC Class 1 (MELT)</option>
                  <option>US Class A CDL</option>
                  <option>Alberta Class 1</option>
                  <option>Other Commercial</option>
                </select>
              </div>

              <div>
                <label htmlFor="drv-exp" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-1.5">
                  Years Verifiable Exp.
                </label>
                <input
                  id="drv-exp"
                  type="number"
                  min={0}
                  max={50}
                  required
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="drv-division" className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-1.5">
                  Preferred Division
                </label>
                <select
                  id="drv-division"
                  value={preferredDivision}
                  onChange={(e) => setPreferredDivision(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-[#e87a24]"
                >
                  <option>Cross-Border West Coast (YVR–LAX)</option>
                  <option>Mountain Corridor (YVR–YYC)</option>
                  <option>Pacific Northwest Relay (YVR–SEA)</option>
                  <option>Team Expedited Cold-Chain</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#98a4b5] uppercase mb-2">
                Endorsements &amp; Experience
              </span>
              <div className="grid grid-cols-2 gap-2">
                {ENDORSEMENT_OPTIONS.map((opt) => {
                  const checked = endorsements.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleEndorsement(opt)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        checked
                          ? "border-[#e87a24] bg-[#e87a24]/15 text-white font-medium"
                          : "border-white/10 bg-[#06080c] text-[#98a4b5] hover:border-white/25"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-3 text-xs text-[#cbd5e1] cursor-pointer">
              <input
                type="checkbox"
                checked={cleanAbstract}
                onChange={(e) => setCleanAbstract(e.target.checked)}
                className="h-4 w-4 rounded accent-[#e87a24]"
              />
              I hold a clean 5-year commercial driver&apos;s abstract and am eligible to cross the US/Canada border.
            </label>

            <textarea
              rows={2}
              placeholder="Availability date or team partner details (optional)"
              aria-label="Additional driver notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#06080c] px-4 py-3 text-sm text-white placeholder-[#7f8ca0] outline-none focus:border-[#e87a24]"
            />

            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {receipt ? (
              <div className="rounded-xl border border-[#22c55e]/40 bg-[#22c55e]/10 p-5">
                <div className="flex items-center gap-2 text-[#4ade80] font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Application Received — {receipt.id}
                </div>
                <p className="mt-2 text-sm text-[#d6e4dc]">
                  Thank you for applying to Northline Freight. Our Recruiting &amp; Safety Director
                  will reach out within one business day.
                </p>
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-xs font-bold tracking-[0.14em] text-[#06080c] uppercase transition hover:bg-[#e87a24] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  <>
                    Submit Driver Application
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
