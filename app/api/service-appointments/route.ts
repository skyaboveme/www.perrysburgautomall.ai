import { z } from "zod";
import {
  saveServiceAppointment,
  SERVICE_MENU_CATALOG,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

const ServiceApptSchema = z.object({
  dealershipId: z.string().default("dlr_buick_gmc"),
  bookingChannel: z
    .enum(["web_ai", "external_agent_api", "parts_desk"])
    .default("web_ai"),
  serviceCategory: z.enum([
    "oil_maintenance",
    "ev_battery_service",
    "brakes_tires",
    "factory_recall",
    "oem_parts_order",
  ]),
  vehicleYear: z.number().int().min(1990).max(2028),
  vehicleMake: z.string().trim().min(1).max(60),
  vehicleModel: z.string().trim().min(1).max(80),
  vin: z.string().trim().max(32).optional(),
  mileage: z.number().int().min(0).max(999999).optional(),
  preferredSlot: z.string().trim().min(4).max(80),
  customerName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(30),
  loanerRequested: z.boolean().default(false),
  notes: z.string().trim().max(800).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ServiceApptSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Please check all required service booking fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const menuItem = SERVICE_MENU_CATALOG.find(
      (m) => m.category === data.serviceCategory
    );

    const makeLower = data.vehicleMake.toLowerCase();
    const routedDealershipId =
      makeLower.includes("volvo")
        ? "dlr_volvo"
        : makeLower.includes("volkswagen") || makeLower === "vw"
        ? "dlr_volkswagen"
        : makeLower.includes("buick") || makeLower.includes("gmc")
        ? "dlr_buick_gmc"
        : data.dealershipId;

    const id = `SRV-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;

    await saveServiceAppointment({
      id,
      dealershipId: routedDealershipId,
      bookingChannel: data.bookingChannel,
      serviceCategory: data.serviceCategory,
      vehicleYear: data.vehicleYear,
      vehicleMake: data.vehicleMake,
      vehicleModel: data.vehicleModel,
      vin: data.vin,
      mileage: data.mileage,
      preferredSlot: data.preferredSlot,
      customerName: data.customerName,
      email: data.email,
      phone: data.phone,
      loanerRequested: data.loanerRequested,
      estimatedPriceCents: menuItem ? menuItem.priceDollars * 100 : undefined,
      notes: data.notes,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    });

    return Response.json(
      {
        ok: true,
        appointmentId: id,
        status: "confirmed",
        bayType: menuItem?.bayType ?? "Factory Certified Bay",
        estimatedPriceDollars: menuItem?.priceDollars ?? 0,
        preferredSlot: data.preferredSlot,
        routedDealershipId,
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Booking failed." },
      { status: 500 }
    );
  }
}
