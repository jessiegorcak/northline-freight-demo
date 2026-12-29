import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateFreightQuote, type EquipmentType, type HubCode } from "@/lib/freight";
import { listQuotes, saveQuote, type StoredQuote } from "@/lib/store";
import { sendTransactionalEmail } from "@/lib/email";

const quoteSchema = z.object({
  origin: z.enum(["YVR", "SEA", "YYC", "PDX", "SFO", "LAX"]),
  destination: z.enum(["YVR", "SEA", "YYC", "PDX", "SFO", "LAX"]),
  equipment: z.enum(["reefer", "dry-van", "flatbed", "team-expedited"]),
  weightLbs: z.coerce.number().min(500).max(48000),
  commodity: z.string().trim().min(2).max(120).default("General Palletized Freight"),
  pickupDate: z.string().trim().min(4).max(32),
  contactName: z.string().trim().min(2).max(100),
  company: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(140),
  phone: z.string().trim().min(7).max(40),
  notes: z.string().trim().max(500).optional().default(""),
});

export async function GET() {
  const quotes = await listQuotes();
  return NextResponse.json({
    count: quotes.length,
    recent: quotes.slice(0, 5).map((q) => ({
      id: q.id,
      lane: `${q.origin} → ${q.destination}`,
      equipment: q.equipment,
      estimatedTotalUsd: q.estimatedTotalUsd,
      createdAt: q.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid freight quote details", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const calc = calculateFreightQuote({
      origin: input.origin as HubCode,
      destination: input.destination as HubCode,
      equipment: input.equipment as EquipmentType,
      weightLbs: input.weightLbs,
    });

    const id = `NL-Q-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const createdAt = new Date().toISOString();

    const notifyTo = process.env.LEAD_NOTIFY_EMAIL?.trim() || input.email;
    const emailRes = await sendTransactionalEmail({
      to: notifyTo,
      replyTo: input.email,
      subject: `[Northline Freight Quote ${id}] ${calc.origin.city} → ${calc.destination.city} ($${calc.estimatedTotalUsd.toLocaleString()} USD)`,
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;background:#07090d;color:#f4f6f8;padding:32px;border-radius:12px;">
          <p style="color:#e87a24;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;margin:0 0 8px;">Northline Freight · Cross-Border Dispatch</p>
          <h2 style="margin:0 0 16px;font-size:22px;">Instant Quote ${id}</h2>
          <p style="color:#a0aab8;margin:0 0 20px;">${calc.origin.city}, ${calc.origin.region} → ${calc.destination.city}, ${calc.destination.region} (${calc.distanceMiles} mi · ${calc.equipment.label})</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#8a94a6;">Estimated Rate</td><td style="padding:8px 0;text-align:right;font-weight:700;color:#f4f6f8;">$${calc.estimatedTotalUsd.toLocaleString()} USD ($${calc.estimatedLowUsd.toLocaleString()}–$${calc.estimatedHighUsd.toLocaleString()})</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Transit Window</td><td style="padding:8px 0;text-align:right;">${calc.transitHoursMin}–${calc.transitHoursMax} hrs</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Weight / Commodity</td><td style="padding:8px 0;text-align:right;">${input.weightLbs.toLocaleString()} lbs · ${input.commodity}</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Pickup Target</td><td style="padding:8px 0;text-align:right;">${input.pickupDate}</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Shipper Contact</td><td style="padding:8px 0;text-align:right;">${input.contactName} (${input.company}) · ${input.phone}</td></tr>
          </table>
        </div>
      `,
    });

    const record: StoredQuote = {
      id,
      createdAt,
      origin: input.origin,
      destination: input.destination,
      equipment: input.equipment,
      weightLbs: input.weightLbs,
      commodity: input.commodity,
      pickupDate: input.pickupDate,
      contactName: input.contactName,
      company: input.company,
      email: input.email,
      phone: input.phone,
      notes: input.notes,
      estimatedTotalUsd: calc.estimatedTotalUsd,
      estimatedLowUsd: calc.estimatedLowUsd,
      estimatedHighUsd: calc.estimatedHighUsd,
      distanceMiles: calc.distanceMiles,
      crossBorder: calc.crossBorder,
      emailSent: emailRes.sent,
    };

    await saveQuote(record);

    return NextResponse.json(
      {
        id,
        createdAt,
        quote: calc,
        emailDispatched: emailRes.sent,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process quote" },
      { status: 500 }
    );
  }
}
