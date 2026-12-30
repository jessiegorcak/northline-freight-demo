import { ShieldCheck, FileCheck2, Globe2, Lock, Award, Scale } from "lucide-react";

const CERTIFICATIONS = [
  {
    icon: ShieldCheck,
    code: "C-TPAT TIER 3",
    title: "US Customs Validated",
    detail:
      "Highest tier of Customs-Trade Partnership Against Terrorism, unlocking dedicated FAST border lanes and minimal secondary inspections.",
  },
  {
    icon: FileCheck2,
    code: "USDOT #3847291",
    title: "FMCSA Satisfactory Rating",
    detail:
      "Full interstate US operating authority (MC-1492840) with clean CSA BASIC scores and automated ELD compliance.",
  },
  {
    icon: Award,
    code: "BC NSC CERTIFIED",
    title: "National Safety Code",
    detail:
      "Satisfactory-Unaudited provincial safety certificate with in-house preventative maintenance and CVIP inspection bay in Surrey, BC.",
  },
  {
    icon: Scale,
    code: "IFTA & IRP",
    title: "48 States + 10 Provinces",
    detail:
      "Apportioned cross-border registration and automated satellite IFTA fuel-tax reporting across every North American jurisdiction.",
  },
  {
    icon: Globe2,
    code: "PIP & BONDED",
    title: "CBSA Partners in Protection",
    detail:
      "US and Canadian customs-bonded carrier enabling seamless in-bond transits, ACE/ACI eManifest filing, and rapid port drayage.",
  },
  {
    icon: Lock,
    code: "$5M / $500K",
    title: "Full Cold-Chain Insurance",
    detail:
      "$5M commercial general & auto liability plus $500K cargo with reefer-breakdown endorsement for high-value pharma and perishables.",
  },
];

export function ComplianceSection() {
  return (
    <section id="compliance" className="relative border-t border-white/10 bg-[#06080c] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0a0e16]">
          <div className="aspect-[16/9] sm:aspect-[21/9] w-full">
            <img
              src="/media/terminal-compliance.webp"
              alt="Northline Freight trucks clearing a bright, modern Canada–US commercial border crossing on a clear blue-sky day"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.82) 22%, rgba(255,255,255,0.35) 42%, rgba(255,255,255,0) 62%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to right, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 38%, rgba(255,255,255,0) 62%)",
            }}
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-12">
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#e87a24] uppercase mb-2">
              04 · Regulatory Authority & Border Security
            </p>
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl max-w-3xl">
              CREDENTIALED FOR ZERO-FRICTION BORDERS.
            </h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#c3cedd]">
              Headquartered 12 minutes from the Pacific Highway / Blaine commercial port of entry,
              Northline holds every US and Canadian credential enterprise shippers require.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.code}
              className="rounded-2xl border border-white/10 bg-[#0c1017] p-6 transition hover:border-[#e87a24]/45"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#e87a24]">
                  <cert.icon className="h-5 w-5" />
                </span>
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] text-[#e87a24]">
                  {cert.code}
                </span>
              </div>
              <h3 className="font-display mt-5 text-lg font-bold text-white">{cert.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#98a4b5]">{cert.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
