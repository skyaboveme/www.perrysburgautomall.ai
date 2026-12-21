import { z } from "zod";
import {
  getVehicleBySlugOrVin,
  saveWholesaleOffer,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

const WholesaleOfferSchema = z.object({
  vin: z.string().min(11).max(32),
  buyerType: z.enum([
    "dealer",
    "wholesaler",
    "ai_buyer_bot",
    "auction_network",
  ]),
  companyName: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).optional(),
  dealerLicense: z.string().trim().max(50).optional(),
  offerAmountDollars: z.number().min(2000).max(250000),
  notes: z.string().trim().max(600).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = WholesaleOfferSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Invalid wholesale offer payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const vehicle = await getVehicleBySlugOrVin(data.vin);
    if (!vehicle) {
      return Response.json({ error: "VIN not found in inventory." }, { status: 404 });
    }

    const offerCents = Math.round(data.offerAmountDollars * 100);
    const floorCents =
      vehicle.wholesaleFloorCents ?? Math.round(vehicle.salePriceCents * 0.86);

    const autoDecision: "auto_accept_review" | "counter_ready" | "below_floor" =
      offerCents >= floorCents
        ? "auto_accept_review"
        : offerCents >= Math.round(floorCents * 0.94)
        ? "counter_ready"
        : "below_floor";

    const id = `WHO-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;

    await saveWholesaleOffer({
      id,
      vin: vehicle.vin,
      buyerType: data.buyerType,
      companyName: data.companyName,
      contactName: data.contactName,
      email: data.email,
      phone: data.phone,
      dealerLicense: data.dealerLicense,
      offerAmountCents: offerCents,
      autoDecision,
      notes: data.notes,
      createdAt: new Date().toISOString(),
    });

    return Response.json(
      {
        ok: true,
        offerId: id,
        vin: vehicle.vin,
        daysInStock: vehicle.daysInStock,
        autoDecision,
        message:
          autoDecision === "auto_accept_review"
            ? "Offer meets our automated liquidation floor and has been prioritized for Used Car Director instant sign-off."
            : autoDecision === "counter_ready"
            ? "Offer is within 6% of floor — logged for immediate automated counter-offer from our Used Car Desk."
            : "Offer logged below current liquidation floor; submit a higher bid or call our Wholesale Desk directly.",
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to submit offer." },
      { status: 500 }
    );
  }
}
