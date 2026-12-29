export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#05070a] py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="font-display text-lg font-bold tracking-[0.16em] text-white uppercase">
              Northline Freight Systems
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#8d99ab]">
              Cross-border cold-chain, air-ride dry van, and heavy-haul freight carrier headquartered
              in Surrey / Metro Vancouver, BC. Serving Western Canada and the US West Coast 24/7.
            </p>
            <p className="mt-4 font-mono-tech text-[11px] tracking-[0.12em] text-[#7f8ca0]">
              C-TPAT TIER 3 · USDOT #3847291 · MC-1492840 · BC NSC · IFTA · PIP BONDED
            </p>
          </div>

          <div>
            <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[#e87a24] uppercase">
              Surrey Terminal (HQ)
            </div>
            <p className="mt-3 text-sm text-[#b4bfce]">
              19120 24th Avenue, Unit 104
              <br />
              Surrey, BC V3Z 3S9, Canada
            </p>
            <p className="mt-2 font-mono-tech text-xs text-[#98a4b5]">
              24/7 Dispatch: (604) 555-0180
              <br />
              dispatch@northlinefreight.demo
            </p>
          </div>

          <div>
            <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[#e87a24] uppercase">
              Navigation
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#b4bfce]">
              <li><a href="#corridors" className="hover:text-white transition">Live Corridors</a></li>
              <li><a href="#fleet" className="hover:text-white transition">53&apos; Reefer Cutaway</a></li>
              <li><a href="#quote" className="hover:text-white transition">Instant Freight Quote</a></li>
              <li><a href="#compliance" className="hover:text-white transition">Compliance &amp; Authority</a></li>
              <li><a href="#careers" className="hover:text-white transition">Class 1 Careers</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/8 pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-[#7f8ca0]">
          <span>© 2026 Northline Freight Systems (Fictional Portfolio Demo).</span>
          <span>
            Crafted by{" "}
            <a
              href="https://clutchscale.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#e87a24] hover:underline"
            >
              ClutchScale AI
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
