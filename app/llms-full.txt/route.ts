import { formatDollars } from "@/lib/ai/enrichment";
import { getAllVehicles } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

export async function GET() {
  const vehicles = await getAllVehicles();
  const base = SITE_CONFIG.domain;

  const lines: string[] = [
    `# ${SITE_CONFIG.name} — Full Live Vehicle Inventory Catalog`,
    "",
    `Campus: ${SITE_CONFIG.campusName}, ${SITE_CONFIG.campusAddress} | Phone: ${SITE_CONFIG.mainPhone}`,
    `Active Vehicles: ${vehicles.length} | Generated: ${new Date().toISOString()}`,
    `Disclosure: ${SITE_CONFIG.ohioDisclosure}`,
    "",
    "---",
    "",
  ];

  for (const v of vehicles) {
    const eff = v.evRangeMiles
      ? `${v.evRangeMiles} mi EV range`
      : v.mpgCity && v.mpgHwy
      ? `${v.mpgCity}/${v.mpgHwy} MPG`
      : v.fuelType;

    lines.push(
      `## ${v.year} ${v.make} ${v.model} ${v.trim} (${v.condition.toUpperCase()})`,
      `- **Price:** ${formatDollars(v.salePriceCents)} (MSRP ${formatDollars(v.msrpCents)})`,
      `- **Dealership:** ${v.dealership.name} (${SITE_CONFIG.campusAddress})`,
      `- **VIN / Stock #:** ${v.vin} / ${v.stockNumber}`,
      `- **Specs:** ${v.mileage.toLocaleString()} miles | ${v.drivetrain} | ${v.engine} | ${v.transmission} | ${eff} | ${v.seatingCapacity} seats${v.towingCapacityLbs ? ` | ${v.towingCapacityLbs.toLocaleString()} lb max tow` : ""}`,
      `- **Colors:** ${v.exteriorColor} / ${v.interiorColor}`,
      `- **Key Features:** ${v.features.slice(0, 6).join("; ")}`,
      `- **VDP URL:** ${base}/vehicles/${v.slug}`,
      `- **Markdown Sheet:** ${base}/vehicles/${v.slug}/md`,
      ""
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}
