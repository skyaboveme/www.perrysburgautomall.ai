import { getAllVehicles } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

function tsvCell(val: string | number | undefined): string {
  return String(val ?? "")
    .replace(/\t/g, " ")
    .replace(/\r?\n/g, " ")
    .trim();
}

/**
 * Google Merchant Center Vehicle Listings / Vehicle Ads TSV Feed
 * Follows Google's official Vehicle Listings specification.
 */
export async function GET() {
  const vehicles = await getAllVehicles();
  const base = SITE_CONFIG.domain;

  const headers = [
    "id",
    "vin",
    "store_code",
    "title",
    "description",
    "make",
    "model",
    "year",
    "trim",
    "condition",
    "certified_pre_owned",
    "mileage",
    "price",
    "link_template",
    "image_link",
    "vehicle_fulfillment",
    "color",
    "drivetrain",
    "fuel_type",
    "body_style",
    "transmission",
    "engine",
    "availability",
  ];

  const rows = [headers.join("\t")];

  for (const v of vehicles) {
    const storeCode = `PAM_${v.dealership.slug.toUpperCase().replace(/-/g, "_")}`;
    const googleCondition = v.condition === "new" ? "new" : "used";
    const cpoFlag = v.condition === "cpo" ? "yes" : "no";
    const price = `${(v.salePriceCents / 100).toFixed(2)} USD`;
    const mileage = `${v.mileage} miles`;
    const link = `${base}/vehicles/${v.slug}?store={store_code}`;
    const firstMedia = v.media[0]?.sourceUrl;
    const img =
      firstMedia && firstMedia.startsWith("http")
        ? firstMedia
        : `${base}/api/media/${v.vin}`;

    rows.push(
      [
        v.vin,
        v.vin,
        storeCode,
        `${v.year} ${v.make} ${v.model} ${v.trim}`,
        v.aiContent.editorialSummary,
        v.make,
        v.model,
        v.year,
        v.trim,
        googleCondition,
        cpoFlag,
        mileage,
        price,
        link,
        img,
        `in_store:${storeCode}`,
        v.exteriorColor,
        v.drivetrain,
        v.fuelType,
        v.bodyStyle,
        v.transmission,
        v.engine,
        v.status === "active" ? "in_stock" : "out_of_stock",
      ]
        .map(tsvCell)
        .join("\t")
    );
  }

  return new Response(rows.join("\n"), {
    headers: {
      "Content-Type": "text/tab-separated-values; charset=utf-8",
      "Content-Disposition": 'inline; filename="perrysburgautomall-google-vehicles.tsv"',
      "Cache-Control": "public, max-age=900",
    },
  });
}
