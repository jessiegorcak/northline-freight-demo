import { NextResponse } from "next/server";
import { z } from "zod";
import { listApplications, saveApplication, type StoredApplication } from "@/lib/store";
import { sendTransactionalEmail } from "@/lib/email";

const appSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(140),
  phone: z.string().trim().min(7).max(40),
  licenseClass: z.enum(["BC Class 1 (MELT)", "US Class A CDL", "Alberta Class 1", "Other Commercial"]),
  yearsExperience: z.coerce.number().min(0).max(50),
  endorsements: z.array(z.string()).default([]),
  preferredDivision: z.enum([
    "Cross-Border West Coast (YVR–LAX)",
    "Mountain Corridor (YVR–YYC)",
    "Pacific Northwest Relay (YVR–SEA)",
    "Team Expedited Cold-Chain",
  ]),
  cleanAbstract: z.boolean().default(true),
  notes: z.string().trim().max(600).optional().default(""),
});

export async function GET() {
  const apps = await listApplications();
  return NextResponse.json({ count: apps.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = appSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your application details", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const id = `NL-D-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const createdAt = new Date().toISOString();

    const notifyTo = process.env.LEAD_NOTIFY_EMAIL?.trim() || input.email;
    const emailRes = await sendTransactionalEmail({
      to: notifyTo,
      replyTo: input.email,
      subject: `[Northline Driver Application ${id}] ${input.fullName} · ${input.licenseClass} (${input.yearsExperience} yrs)`,
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;background:#07090d;color:#f4f6f8;padding:32px;border-radius:12px;">
          <p style="color:#e87a24;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;margin:0 0 8px;">Northline Freight · Fleet Recruiting</p>
          <h2 style="margin:0 0 16px;font-size:22px;">Driver Application ${id}</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#8a94a6;">Applicant</td><td style="padding:8px 0;text-align:right;font-weight:700;">${input.fullName}</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Contact</td><td style="padding:8px 0;text-align:right;">${input.email} · ${input.phone}</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">License / Experience</td><td style="padding:8px 0;text-align:right;">${input.licenseClass} · ${input.yearsExperience} years</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Endorsements</td><td style="padding:8px 0;text-align:right;">${input.endorsements.join(", ") || "None specified"}</td></tr>
            <tr><td style="padding:8px 0;color:#8a94a6;">Preferred Division</td><td style="padding:8px 0;text-align:right;">${input.preferredDivision}</td></tr>
          </table>
        </div>
      `,
    });

    const record: StoredApplication = {
      id,
      createdAt,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      licenseClass: input.licenseClass,
      yearsExperience: input.yearsExperience,
      endorsements: input.endorsements,
      preferredDivision: input.preferredDivision,
      cleanAbstract: input.cleanAbstract,
      notes: input.notes,
      emailSent: emailRes.sent,
    };

    await saveApplication(record);

    return NextResponse.json(
      {
        id,
        createdAt,
        emailDispatched: emailRes.sent,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit application" },
      { status: 500 }
    );
  }
}
