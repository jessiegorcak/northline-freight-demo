import { NextResponse } from "next/server";
import { getLiveShipments, HUBS } from "@/lib/freight";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().toUpperCase();
  const shipments = getLiveShipments();

  const filtered = query
    ? shipments.filter(
        (s) =>
          s.bol.toUpperCase().includes(query) ||
          s.id.toUpperCase().includes(query) ||
          s.unit.toUpperCase().includes(query) ||
          s.origin.includes(query) ||
          s.destination.includes(query)
      )
    : shipments;

  return NextResponse.json({
    shipments: filtered,
    hubs: HUBS,
    updatedAt: new Date().toISOString(),
  });
}
