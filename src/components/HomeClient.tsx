"use client";

import { useState } from "react";
import type { EquipmentType } from "@/lib/freight";
import { Navbar } from "@/components/Navbar";
import { HeroScrollSequence } from "@/components/HeroScrollSequence";
import { CorridorMapSection } from "@/components/CorridorMapSection";
import { FleetCutawaySection } from "@/components/FleetCutawaySection";
import { QuoteCalculatorSection } from "@/components/QuoteCalculatorSection";
import { ComplianceSection } from "@/components/ComplianceSection";
import { DriverRecruitingSection } from "@/components/DriverRecruitingSection";
import { Footer } from "@/components/Footer";
import { HubReturnPill } from "@/components/HubReturnPill";

export function HomeClient() {
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentType>("reefer");

  return (
    <div className="min-h-screen bg-[#06080c] text-[#f4f6f8]">
      <Navbar />
        <HubReturnPill />
      <main>
        <HeroScrollSequence />
        <CorridorMapSection />
        <FleetCutawaySection onSelectEquipment={(eq) => setSelectedEquipment(eq)} />
        <QuoteCalculatorSection selectedEquipment={selectedEquipment} />
        <ComplianceSection />
        <DriverRecruitingSection />
      </main>
      <Footer />
    </div>
  );
}
