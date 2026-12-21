import { searchInventory } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import type { VehicleCondition } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const condition = searchParams.get("condition");
  const maxPrice = searchParams.get("maxPrice");
  const limit = searchParams.get("limit");

  const res = await searchInventory({
    q: searchParams.get("q") || undefined,
    dealership: searchParams.get("dealership") || undefined,
    condition:
      condition === "new" || condition === "cpo" || condition === "used"
        ? (condition as VehicleCondition)
        : undefined,
    make: searchParams.get("make") || undefined,
    model: searchParams.get("model") || undefined,
    bodyStyle: searchParams.get("bodyStyle") || undefined,
    drivetrain: searchParams.get("drivetrain") || undefined,
    fuelType: searchParams.get("fuelType") || undefined,
    maxPrice: maxPrice ? Number(maxPrice) || undefined : undefined,
    limit: limit ? Math.min(100, Number(limit) || 50) : 50,
  });

  return Response.json(
    {
      provider: SITE_CONFIG.name,
      campusAddress: SITE_CONFIG.campusAddress,
      phone: SITE_CONFIG.mainPhone,
      total: res.total,
      vehicles: res.vehicles.map((v) => ({
        vin: v.vin,
        stockNumber: v.stockNumber,
        status: v.status,
        condition: v.condition,
        year: v.year,
        make: v.make,
        model: v.model,
        trim: v.trim,
        bodyStyle: v.bodyStyle,
        drivetrain: v.drivetrain,
        fuelType: v.fuelType,
        engine: v.engine,
        transmission: v.transmission,
        mpgCity: v.mpgCity,
        mpgHwy: v.mpgHwy,
        evRangeMiles: v.evRangeMiles,
        mileage: v.mileage,
        exteriorColor: v.exteriorColor,
        interiorColor: v.interiorColor,
        seatingCapacity: v.seatingCapacity,
        towingCapacityLbs: v.towingCapacityLbs,
        msrpDollars: Math.round(v.msrpCents / 100),
        salePriceDollars: Math.round(v.salePriceCents / 100),
        dealership: {
          slug: v.dealership.slug,
          name: v.dealership.name,
          phone: v.dealership.phone,
        },
        vdpUrl: `${SITE_CONFIG.domain}/vehicles/${v.slug}`,
        markdownUrl: `${SITE_CONFIG.domain}/vehicles/${v.slug}/md`,
        dealerVdpUrl: v.dealerVdpUrl,
        imageUrls: v.media.map((m) => m.sourceUrl),
        aiSummary: v.aiContent.editorialSummary,
        semanticTags: v.aiContent.semanticTags,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
