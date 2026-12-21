import { getCampusFeedSnapshotEnvelope } from "@/lib/inventory/feed-adapter";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return /[",\r\n]/.test(s) ? `"${s}"` : s;
}

/**
 * Standard vAuto / HomeNet / Dealer.com compatible CSV export of the temporary
 * Perrysburg Auto Mall sample feed — ready for testing drop-in CSV syndication.
 */
export async function GET() {
  const feed = getCampusFeedSnapshotEnvelope();
  const headers = [
    "vin",
    "stock_number",
    "dealership_slug",
    "condition",
    "year",
    "make",
    "model",
    "trim",
    "body_style",
    "drivetrain",
    "fuel_type",
    "transmission",
    "engine",
    "mpg_city",
    "mpg_hwy",
    "ev_range",
    "mileage",
    "exterior_color",
    "interior_color",
    "seating",
    "towing_lbs",
    "msrp",
    "price",
    "vdp_url",
    "image_urls",
    "features",
  ];

  const lines = [headers.join(",")];
  for (const v of feed.vehicles) {
    lines.push(
      [
        v.vin,
        v.stockNumber,
        v.dealershipSlug,
        v.condition,
        v.year,
        v.make,
        v.model,
        v.trim,
        v.bodyStyle,
        v.drivetrain,
        v.fuelType,
        v.transmission,
        v.engine,
        v.mpgCity ?? "",
        v.mpgHwy ?? "",
        v.evRangeMiles ?? "",
        v.mileage ?? 0,
        v.exteriorColor,
        v.interiorColor,
        v.seatingCapacity ?? "",
        v.towingCapacityLbs ?? "",
        v.msrpDollars ?? v.salePriceDollars,
        v.salePriceDollars,
        v.dealerVdpUrl,
        (v.imageUrls ?? []).join("|"),
        (v.features ?? []).join("|"),
      ]
        .map(csvCell)
        .join(",")
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="perrysburg-campus-feed.csv"',
      "Cache-Control": "public, max-age=300",
    },
  });
}
