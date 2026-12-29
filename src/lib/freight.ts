export type HubCode = "YVR" | "SEA" | "YYC" | "PDX" | "SFO" | "LAX";

export interface Hub {
  code: HubCode;
  city: string;
  region: string;
  country: "CA" | "US";
  /** Percentage coordinates mapped directly onto /media/corridor-map.webp */
  x: number;
  y: number;
  terminal: string;
}

export const HUBS: Record<HubCode, Hub> = {
  YVR: {
    code: "YVR",
    city: "Vancouver",
    region: "BC",
    country: "CA",
    x: 45.8,
    y: 25.5,
    terminal: "Surrey Cross-Border Hub (HQ)",
  },
  SEA: {
    code: "SEA",
    city: "Seattle",
    region: "WA",
    country: "US",
    x: 46.8,
    y: 33.8,
    terminal: "Kent Valley Cold-Chain Dock",
  },
  YYC: {
    code: "YYC",
    city: "Calgary",
    region: "AB",
    country: "CA",
    x: 61.5,
    y: 21.5,
    terminal: "Foothills Industrial Relay",
  },
  PDX: {
    code: "PDX",
    city: "Portland",
    region: "OR",
    country: "US",
    x: 46.2,
    y: 42.5,
    terminal: "Columbia River Gateway",
  },
  SFO: {
    code: "SFO",
    city: "Oakland / Bay Area",
    region: "CA",
    country: "US",
    x: 49.0,
    y: 65.5,
    terminal: "East Bay Intermodal Yard",
  },
  LAX: {
    code: "LAX",
    city: "Los Angeles",
    region: "CA",
    country: "US",
    x: 59.5,
    y: 82.0,
    terminal: "Inland Empire Distribution",
  },
};

export type EquipmentType = "reefer" | "dry-van" | "flatbed" | "team-expedited";

export interface EquipmentSpec {
  id: EquipmentType;
  label: string;
  shortLabel: string;
  ratePerMile: number;
  minCharge: number;
  maxWeightLbs: number;
  tempControl: string;
}

export const EQUIPMENT_SPECS: Record<EquipmentType, EquipmentSpec> = {
  reefer: {
    id: "reefer",
    label: "53' Multi-Temp Reefer",
    shortLabel: "Multi-Temp Reefer",
    ratePerMile: 3.45,
    minCharge: 1250,
    maxWeightLbs: 44000,
    tempControl: "-25°C to +25°C Dual-Zone",
  },
  "dry-van": {
    id: "dry-van",
    label: "53' Air-Ride Dry Van",
    shortLabel: "Air-Ride Dry Van",
    ratePerMile: 2.75,
    minCharge: 950,
    maxWeightLbs: 45000,
    tempControl: "Ambient / Vented",
  },
  flatbed: {
    id: "flatbed",
    label: "53' Step-Deck Flatbed",
    shortLabel: "Step-Deck Flatbed",
    ratePerMile: 3.65,
    minCharge: 1400,
    maxWeightLbs: 48000,
    tempControl: "Open Deck / Tarped",
  },
  "team-expedited": {
    id: "team-expedited",
    label: "Team Expedited (Reefer/Van)",
    shortLabel: "Team Expedited",
    ratePerMile: 4.35,
    minCharge: 1850,
    maxWeightLbs: 44000,
    tempControl: "Continuous Non-Stop",
  },
};

const DISTANCE_MILES: Record<string, number> = {
  "YVR-SEA": 145,
  "YVR-YYC": 605,
  "YVR-PDX": 318,
  "YVR-SFO": 950,
  "YVR-LAX": 1278,
  "SEA-YYC": 695,
  "SEA-PDX": 174,
  "SEA-SFO": 808,
  "SEA-LAX": 1135,
  "YYC-PDX": 765,
  "YYC-SFO": 1350,
  "YYC-LAX": 1560,
  "PDX-SFO": 635,
  "PDX-LAX": 965,
  "SFO-LAX": 382,
};

export function getLaneDistanceMiles(origin: HubCode, destination: HubCode): number {
  if (origin === destination) return 45;
  return (
    DISTANCE_MILES[`${origin}-${destination}`] ??
    DISTANCE_MILES[`${destination}-${origin}`] ??
    550
  );
}

export interface QuoteCalculation {
  origin: Hub;
  destination: Hub;
  equipment: EquipmentSpec;
  distanceMiles: number;
  distanceKm: number;
  crossBorder: boolean;
  borderPort: string | null;
  transitHoursMin: number;
  transitHoursMax: number;
  linehaulUsd: number;
  fuelSurchargeUsd: number;
  borderClearanceUsd: number;
  heavyWeightFeeUsd: number;
  estimatedTotalUsd: number;
  estimatedLowUsd: number;
  estimatedHighUsd: number;
}

export function calculateFreightQuote(params: {
  origin: HubCode;
  destination: HubCode;
  equipment: EquipmentType;
  weightLbs: number;
}): QuoteCalculation {
  const origin = HUBS[params.origin];
  const destination = HUBS[params.destination];
  const equipment = EQUIPMENT_SPECS[params.equipment];
  const distanceMiles = getLaneDistanceMiles(params.origin, params.destination);
  const distanceKm = Math.round(distanceMiles * 1.60934);
  const crossBorder = origin.country !== destination.country;

  let borderPort: string | null = null;
  if (crossBorder) {
    borderPort =
      origin.code === "YYC" || destination.code === "YYC"
        ? "Coutts, AB / Sweetgrass, MT (FAST)"
        : "Pacific Highway, BC / Blaine, WA (FAST)";
  }

  const rawLinehaul = distanceMiles * equipment.ratePerMile;
  const linehaulUsd = Math.round(Math.max(equipment.minCharge, rawLinehaul));
  const fuelSurchargeUsd = Math.round(linehaulUsd * 0.165);
  const borderClearanceUsd = crossBorder ? 185 : 0;
  const heavyWeightFeeUsd =
    params.weightLbs > 40000 ? Math.round((params.weightLbs - 40000) * 0.04) : 0;

  const estimatedTotalUsd =
    linehaulUsd + fuelSurchargeUsd + borderClearanceUsd + heavyWeightFeeUsd;

  const avgMph = params.equipment === "team-expedited" ? 56 : 44;
  const baseHours = Math.max(4, Math.round(distanceMiles / avgMph));
  const borderBuffer = crossBorder ? 2 : 0;
  const transitHoursMin = baseHours + borderBuffer;
  const transitHoursMax = Math.round(transitHoursMin * 1.18) + 2;

  return {
    origin,
    destination,
    equipment,
    distanceMiles,
    distanceKm,
    crossBorder,
    borderPort,
    transitHoursMin,
    transitHoursMax,
    linehaulUsd,
    fuelSurchargeUsd,
    borderClearanceUsd,
    heavyWeightFeeUsd,
    estimatedTotalUsd,
    estimatedLowUsd: Math.round(estimatedTotalUsd * 0.94),
    estimatedHighUsd: Math.round(estimatedTotalUsd * 1.07),
  };
}

export interface LiveShipment {
  id: string;
  bol: string;
  unit: string;
  laneId: string;
  origin: HubCode;
  destination: HubCode;
  equipment: EquipmentType;
  commodity: string;
  status: "IN TRANSIT" | "CLEARED CUSTOMS" | "LOADING AT DOCK" | "FINAL APPROACH";
  customsCode: string;
  tempCelsius: number | null;
  speedMph: number;
  progress: number;
  etaLabel: string;
  distanceRemainingMiles: number;
  lastPing: string;
}

const BASE_SHIPMENTS: Omit<LiveShipment, "progress" | "lastPing" | "distanceRemainingMiles">[] = [
  {
    id: "SHP-101",
    bol: "NL-88412-YVR",
    unit: "TRACTOR #418 · REEFER #R-904",
    laneId: "YVR-LAX",
    origin: "YVR",
    destination: "LAX",
    equipment: "reefer",
    commodity: "Biopharma Cold-Chain (2°C–8°C)",
    status: "CLEARED CUSTOMS",
    customsCode: "PAPS #9048-112 · BLAINE FAST",
    tempCelsius: 4.1,
    speedMph: 62,
    etaLabel: "Tomorrow 06:30 PST",
  },
  {
    id: "SHP-102",
    bol: "NL-88419-YYC",
    unit: "TRACTOR #209 · REEFER #R-712",
    laneId: "YVR-YYC",
    origin: "YVR",
    destination: "YYC",
    equipment: "reefer",
    commodity: "Fresh Pacific Seafood (-18°C)",
    status: "IN TRANSIT",
    customsCode: "DOMESTIC BC → AB · HWY 1",
    tempCelsius: -18.4,
    speedMph: 58,
    etaLabel: "Today 21:45 MST",
  },
  {
    id: "SHP-103",
    bol: "NL-88425-SEA",
    unit: "TRACTOR #311 · VAN #V-402",
    laneId: "YVR-SEA",
    origin: "YVR",
    destination: "SEA",
    equipment: "dry-van",
    commodity: "Aerospace Precision Assemblies",
    status: "FINAL APPROACH",
    customsCode: "C-TPAT TIER 3 · PRE-CLEARED",
    tempCelsius: null,
    speedMph: 54,
    etaLabel: "Today 14:15 PST",
  },
  {
    id: "SHP-104",
    bol: "NL-88431-LAX",
    unit: "TRACTOR #504 · REEFER #R-988",
    laneId: "LAX-YVR",
    origin: "LAX",
    destination: "YVR",
    equipment: "team-expedited",
    commodity: "Organic Produce · Team Express",
    status: "IN TRANSIT",
    customsCode: "PARS #7732-901 · ACE FILED",
    tempCelsius: 2.3,
    speedMph: 65,
    etaLabel: "Tomorrow 04:10 PST",
  },
  {
    id: "SHP-105",
    bol: "NL-88440-SEA",
    unit: "TRACTOR #117 · DECK #F-205",
    laneId: "YYC-SEA",
    origin: "YYC",
    destination: "SEA",
    equipment: "flatbed",
    commodity: "Modular Industrial Switchgear",
    status: "CLEARED CUSTOMS",
    customsCode: "PAPS #9051-440 · BONDED",
    tempCelsius: null,
    speedMph: 60,
    etaLabel: "Tomorrow 09:00 PST",
  },
];

export function getLiveShipments(nowMs = Date.now()): LiveShipment[] {
  const minutePhase = (nowMs / 1000) % 3600;
  return BASE_SHIPMENTS.map((item, idx) => {
    const baseOffset = [0.42, 0.56, 0.78, 0.34, 0.61][idx] ?? 0.5;
    const drift = ((minutePhase / 3600) * 0.25 + idx * 0.07) % 0.35;
    const progress = Number(Math.min(0.92, Math.max(0.12, (baseOffset + drift) % 0.92)).toFixed(3));
    const totalMiles = getLaneDistanceMiles(item.origin, item.destination);
    const distanceRemainingMiles = Math.max(12, Math.round(totalMiles * (1 - progress)));
    const tempJitter =
      item.tempCelsius !== null
        ? Number((item.tempCelsius + Math.sin(nowMs / 15000 + idx) * 0.2).toFixed(1))
        : null;

    return {
      ...item,
      tempCelsius: tempJitter,
      progress,
      distanceRemainingMiles,
      lastPing: new Date(nowMs - (idx * 9 + 4) * 1000).toISOString(),
    };
  });
}
