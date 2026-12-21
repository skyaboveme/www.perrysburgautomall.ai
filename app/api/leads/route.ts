import { z } from "zod";
import { getVehicleBySlugOrVin, saveLead } from "@/lib/db/repository";
import { CAMPUS_DEALERSHIPS, getDealershipById } from "@/lib/dealerships";
import { buildAdfXmlPayload } from "@/lib/leads/adf";

export const dynamic = "force-dynamic";

const LeadRequestSchema = z.object({
  vin: z.string().max(32).optional(),
  dealershipId: z.string().min(1),
  leadType: z.enum([
    "availability",
    "test_drive",
    "eprice",
    "trade_in",
    "chat_handoff",
    "fleet",
  ]),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).optional(),
  preferredDate: z.string().trim().max(40).optional(),
  comments: z.string().trim().max(1000).optional(),
  chatSummary: z.string().trim().max(1500).optional(),
  utm: z.record(z.string(), z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LeadRequestSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Please fill out all required fields with a valid email.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const vehicle = data.vin ? await getVehicleBySlugOrVin(data.vin) : null;
    const dealership =
      vehicle?.dealership ??
      getDealershipById(data.dealershipId) ??
      CAMPUS_DEALERSHIPS[0];

    const leadId = `PAM-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const adfXmlPayload = buildAdfXmlPayload({
      leadId,
      leadType: data.leadType,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      preferredDate: data.preferredDate,
      comments: data.comments,
      chatSummary: data.chatSummary,
      dealership,
      vehicle,
      utm: data.utm,
    });

    await saveLead({
      id: leadId,
      vin: vehicle?.vin,
      dealershipId: dealership.id,
      leadType: data.leadType,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      preferredDate: data.preferredDate,
      comments: data.comments,
      chatSummary: data.chatSummary,
      adfXmlPayload,
      deliveryStatus: "logged_local",
      utm: data.utm,
      createdAt: new Date().toISOString(),
    });

    return Response.json(
      {
        ok: true,
        leadId,
        routedTo: dealership.name,
        crmEmail: dealership.crmAdfEmail,
        adfGenerated: true,
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json(
      {
        error: err instanceof Error ? err.message : "Failed to save lead.",
      },
      { status: 500 }
    );
  }
}
