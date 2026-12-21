import { z } from "zod";
import { saveCollisionEstimate } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    {
      facility: "The Wreck Center at Perrysburg Auto Mall",
      address: SITE_CONFIG.campusAddress,
      phone: SITE_CONFIG.mainPhone,
      email: "wreckcenter@pbautomall.com",
      hours: "Mon-Fri 7:30 AM - 5:00 PM (Sat-Sun Closed)",
      facilitySqFt: 23500,
      insuranceCarriersAcceptedCount: 43,
      lifetimeRepairWarranty: true,
      axaltaWaterBasedPaint: true,
      driveThroughEstimateBays: true,
      downdraftSprayBooths: 4,
      frameMachines: 2,
      onSiteCarRentals: true,
      oemCertifications: SITE_CONFIG.trustSignals.oemCertifications,
      evHighVoltageShutdownCertified: true,
      aluminumStructuralRepairCertified: true,
      adasCalibrationInHouse: true,
      insuranceDirectRepairReady: true,
      b2bAdjusterFastTrackEndpoint: `${SITE_CONFIG.domain}/api/collision-estimates`,
      towingCoordination24x7: true,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=600",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

const CollisionSchema = z.object({
  intakeType: z.enum(["b2c_driver", "b2b_adjuster", "tow_emergency"]),
  insuranceCarrier: z.string().trim().max(100).optional(),
  claimNumber: z.string().trim().max(80).optional(),
  adjusterName: z.string().trim().max(100).optional(),
  customerName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(30),
  vehicleYear: z.number().int().min(1990).max(2028),
  vehicleMake: z.string().trim().min(1).max(60),
  vehicleModel: z.string().trim().min(1).max(80),
  vin: z.string().trim().max(32).optional(),
  isEvOrHybrid: z.boolean().default(false),
  drivable: z.boolean().default(true),
  needsTow: z.boolean().default(false),
  damageArea: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(1000).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CollisionSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Please complete all required collision intake fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const isVolvoOrEv =
      d.isEvOrHybrid || d.vehicleMake.toLowerCase().includes("volvo");

    const priorityTier:
      | "oem_ev_priority"
      | "adjuster_fast_track"
      | "tow_urgent"
      | "standard" = d.needsTow || d.intakeType === "tow_emergency"
      ? "tow_urgent"
      : isVolvoOrEv
      ? "oem_ev_priority"
      : d.intakeType === "b2b_adjuster"
      ? "adjuster_fast_track"
      : "standard";

    const id = `COL-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;

    await saveCollisionEstimate({
      id,
      intakeType: d.intakeType,
      insuranceCarrier: d.insuranceCarrier,
      claimNumber: d.claimNumber,
      adjusterName: d.adjusterName,
      customerName: d.customerName,
      email: d.email,
      phone: d.phone,
      vehicleYear: d.vehicleYear,
      vehicleMake: d.vehicleMake,
      vehicleModel: d.vehicleModel,
      vin: d.vin,
      isEvOrHybrid: d.isEvOrHybrid,
      drivable: d.drivable,
      needsTow: d.needsTow,
      damageArea: d.damageArea,
      notes: d.notes,
      priorityTier,
      status: "received",
      createdAt: new Date().toISOString(),
    });

    return Response.json(
      {
        ok: true,
        estimateId: id,
        priorityTier,
        slaMinutes:
          priorityTier === "tow_urgent"
            ? 15
            : priorityTier === "oem_ev_priority" ||
              priorityTier === "adjuster_fast_track"
            ? 30
            : 60,
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to submit estimate." },
      { status: 500 }
    );
  }
}
