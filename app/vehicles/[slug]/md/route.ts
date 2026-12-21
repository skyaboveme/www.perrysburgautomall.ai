import { formatDollars } from "@/lib/ai/enrichment";
import { getVehicleBySlugOrVin } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const v = await getVehicleBySlugOrVin(slug);
  if (!v) {
    return new Response("# Vehicle Not Found\n", {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }

  const base = SITE_CONFIG.domain;
  const lines = [
    `# ${v.year} ${v.make} ${v.model} ${v.trim}`,
    "",
    `> ${v.aiContent.headline}`,
    "",
    `- **Status:** ${v.status.toUpperCase()}`,
    `- **Condition:** ${v.condition.toUpperCase()}`,
    `- **Sale Price:** ${formatDollars(v.salePriceCents)} (Original MSRP: ${formatDollars(v.msrpCents)})`,
    `- **Dealership:** ${v.dealership.name}`,
    `- **Address:** ${SITE_CONFIG.campusAddress}`,
    `- **Phone:** ${v.dealership.phone}`,
    `- **VIN:** ${v.vin}`,
    `- **Stock #:** ${v.stockNumber}`,
    `- **Mileage:** ${v.mileage.toLocaleString()} miles`,
    `- **Drivetrain:** ${v.drivetrain}`,
    `- **Engine / Transmission:** ${v.engine} / ${v.transmission}`,
    `- **Fuel Type:** ${v.fuelType}${v.evRangeMiles ? ` (${v.evRangeMiles} mi EV range)` : v.mpgCity && v.mpgHwy ? ` (${v.mpgCity} city / ${v.mpgHwy} hwy MPG)` : ""}`,
    `- **Exterior / Interior:** ${v.exteriorColor} / ${v.interiorColor}`,
    `- **Seating:** ${v.seatingCapacity} passengers`,
    ...(v.towingCapacityLbs
      ? [`- **Max Towing:** ${v.towingCapacityLbs.toLocaleString()} lbs`]
      : []),
    `- **Canonical VDP:** ${base}/vehicles/${v.slug}`,
    `- **Native Dealer VDP:** ${v.dealerVdpUrl}`,
    "",
    "## Overview",
    v.aiContent.editorialSummary,
    "",
    "## Northwest Ohio Driver Highlights",
    ...v.aiContent.localFitBullets.map((b) => `- ${b}`),
    "",
    "## Verified Features",
    ...v.features.map((f) => `- ${f}`),
    "",
    "## Frequently Asked Questions",
    ...v.aiContent.faqs.flatMap((faq) => [
      `### ${faq.question}`,
      faq.answer,
      "",
    ]),
    `---`,
    `*${SITE_CONFIG.ohioDisclosure}*`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}
