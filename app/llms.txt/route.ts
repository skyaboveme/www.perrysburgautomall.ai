import { formatDollars } from "@/lib/ai/enrichment";
import { getCampusStats } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getGuidePages } from "@/lib/seo/landing-pages";

export const dynamic = "force-dynamic";

export async function GET() {
  const stats = await getCampusStats();
  const base = SITE_CONFIG.domain;

  const lines = [
    `# ${SITE_CONFIG.name}`,
    "",
    `> Unified live vehicle inventory, specifications, and AI buying hub for all dealerships on the ${SITE_CONFIG.campusName} campus (${SITE_CONFIG.campusAddress}, Phone: ${SITE_CONFIG.mainPhone}). Serving ${SITE_CONFIG.areaServed.join(", ")}.`,
    "",
    "## Live Campus Inventory Summary",
    `- Total Active Vehicles: ${stats.totalActive} (${stats.newCount} New, ${stats.cpoCount} Certified Pre-Owned, ${stats.usedCount} Used)`,
    `- Price Range: ${formatDollars(stats.minPriceDollars * 100)} to ${formatDollars(stats.maxPriceDollars * 100)}`,
    `- Electrified (EV / Plug-In Hybrid / Hybrid): ${stats.evHybridCount} models`,
    `- Sales Hours: Mon-Thu 9:00 AM - 8:00 PM, Fri 9:00 AM - 6:00 PM, Sat 9:00 AM - 5:00 PM`,
    "",
    "## Campus Dealerships",
    ...stats.byDealership.map(
      ({ dealership, count, startingPrice }) =>
        `- [${dealership.name}](${base}/dealerships/${dealership.slug}): ${count} vehicles starting at ${formatDollars(startingPrice * 100)} — ${dealership.tagline}`
    ),
    "",
    "## Curated Local Inventory Collections",
    ...getFacetPages().map(
      (f) => `- [${f.h1}](${base}/inventory/${f.slug}): ${f.metaDescription}`
    ),
    "",
    "## Northwest Ohio Buyer & Comparison Guides",
    ...getGuidePages().map(
      (g) => `- [${g.h1}](${base}/guides/${g.slug}): ${g.metaDescription}`
    ),
    "",
    "## Machine-Readable Inventory & AI Feeds",
    `- [Full Live Inventory Markdown Catalog](${base}/llms-full.txt): Complete VIN-level Markdown directory of all active vehicles.`,
    `- [Public Filterable JSON API](${base}/api/v1/vehicles): Query live inventory by make, model, drivetrain, fuelType, dealership, or maxPrice.`,
    `- [Google Merchant Center Vehicle Listings Feed](${base}/feeds/google-vehicles.tsv): Tab-separated vehicle feed formatted for Google Vehicle Listings.`,
    `- [XML Sitemap](${base}/sitemap.xml): All active VDPs, dealerships, collections, and guides.`,
    `- Individual Vehicle Markdown: Append \`/md\` to any VDP URL (e.g., \`${base}/vehicles/<slug>/md\`).`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}
