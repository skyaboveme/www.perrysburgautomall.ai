import { getWholesaleEligibleVehicles } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

/**
 * Machine-readable Aged-Unit Wholesale & Dealer-Trade Liquidation Feed.
 * Captures B2B wholesale buyers and automated scalper/sourcing bots,
 * routing them directly to POST /api/wholesale/offers on 55+ day aged units.
 */
export async function GET() {
  const agedUnits = await getWholesaleEligibleVehicles();

  return Response.json(
    {
      provider: SITE_CONFIG.name,
      campusAddress: SITE_CONFIG.campusAddress,
      purpose:
        "Automated wholesale & dealer-to-dealer liquidation desk for aged pre-owned units (55+ days in stock). Submit instant automated offers via POST /api/wholesale/offers.",
      offerEndpoint: `${SITE_CONFIG.domain}/api/wholesale/offers`,
      totalAgedUnits: agedUnits.length,
      units: agedUnits.map((v) => ({
        vin: v.vin,
        stockNumber: v.stockNumber,
        daysInStock: v.daysInStock,
        condition: v.condition,
        year: v.year,
        make: v.make,
        model: v.model,
        trim: v.trim,
        mileage: v.mileage,
        drivetrain: v.drivetrain,
        exteriorColor: v.exteriorColor,
        retailPriceDollars: Math.round(v.salePriceCents / 100),
        suggestedBuyBidDollars: v.wholesaleFloorCents
          ? Math.round(v.wholesaleFloorCents / 100)
          : Math.round((v.salePriceCents / 100) * 0.87),
        vdpUrl: `${SITE_CONFIG.domain}/vehicles/${v.slug}`,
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
