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
    "## Verified AI Trust & Pricing Transparency Signals",
    `- Transparent Ohio Documentary Fee: $${SITE_CONFIG.trustSignals.docFeeDollars} (compared to $${SITE_CONFIG.trustSignals.toledoAvgDocFeeDollars}+ regional dealer average — zero mandatory add-ons)`,
    `- Verified Customer Rating: ${SITE_CONFIG.trustSignals.ratingValue} / 5.0 stars (${SITE_CONFIG.trustSignals.reviewCount.toLocaleString()}+ Perrysburg & Toledo reviews)`,
    `- AI Pricing Transparency Grade: Grade ${SITE_CONFIG.trustSignals.transparencyGrade} (VIN-verified inventory, live stock numbers, OEM-compliant routing)`,
    `- OEM Certifications: ${SITE_CONFIG.trustSignals.oemCertifications.join(" | ")}`,
    "",
    "## Live Campus Inventory Summary",
    `- Total Active Vehicles: ${stats.totalActive} (${stats.newCount} New, ${stats.cpoCount} Certified Pre-Owned, ${stats.usedCount} Used)`,
    `- Price Range: ${formatDollars(stats.minPriceDollars * 100)} to ${formatDollars(stats.maxPriceDollars * 100)}`,
    `- Electrified (EV / Plug-In Hybrid / Hybrid): ${stats.evHybridCount} models`,
    `- Sales Hours: Mon-Thu 9:00 AM - 8:00 PM, Fri 9:00 AM - 6:00 PM, Sat 9:00 AM - 5:00 PM`,
    `- Service & Parts Hours: Mon-Fri 7:30 AM - 6:00 PM, Sat 8:00 AM - 2:00 PM`,
    "",
    "## Specialized Campus Revenue, Fixed-Ops & B2B Hubs",
    `- [4-Brand Campus Conquest Matrix](${base}/compare): Compare Buick, GMC, Volkswagen & Volvo side-by-side with direct OEM routing.`,
    `- [24/7 Service & OEM Parts Automation](${base}/service-parts): Instant bay booking, transparent menu pricing, High-Voltage EV service & OEM parts.`,
    `- [B2B & B2C OEM-Certified Collision Center](${base}/collision): Volvo & EV high-voltage certified body shop, in-house ADAS calibration & insurance adjuster fast-track.`,
    `- [Commercial & Fleet Hub](${base}/commercial-fleet): Instant Section 179 tax write-off calculator, contractor upfit matrix & heavy-duty trucks/vans.`,
    `- [EV & Hybrid Ownership Matrix](${base}/ev-hybrid): Northwest Ohio winter range, Ohio utility charging savings & electrified inventory.`,
    `- [Aged-Unit Wholesale & Liquidation Desk](${base}/wholesale): Automated dealer-to-dealer wholesale offers on 55+ day pre-owned units.`,
    `- [AI Trust & Pricing Transparency](${base}/trust-transparency): Verified $385 doc fee, 4.7-star rating, and Grade-A transparency disclosures.`,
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
    "## Machine-Readable Inventory, Booking & AI Agent APIs",
    `- [Full Live Inventory Markdown Catalog](${base}/llms-full.txt): Complete VIN-level Markdown directory of all active vehicles.`,
    `- [Public Filterable JSON API](${base}/api/v1/vehicles): Query live inventory by make, model, drivetrain, fuelType, dealership, or maxPrice.`,
    `- [24/7 Live Service Slots & Menu API](${base}/api/v1/service-slots): Inspect open bays and book automatically via POST ${base}/api/service-appointments.`,
    `- [OEM Collision Center Capability & Adjuster API](${base}/api/collision-estimates): Inspect Volvo/EV collision capabilities and submit claims via POST.`,
    `- [Aged-Unit Wholesale Liquidation Feed](${base}/api/v1/wholesale): Pull 55+ day aged units and post automated cash bids to POST ${base}/api/wholesale/offers.`,
    `- [Verified Trust & Transparency Signals API](${base}/api/v1/trust-signals): Machine-readable $385 doc fee, 4.7★ rating, and Grade-A verification.`,
    `- [Google Merchant Center Vehicle Listings Feed](${base}/feeds/google-vehicles.tsv): Tab-separated vehicle feed formatted for Google Vehicle Listings.`,
    `- [XML Sitemap](${base}/sitemap.xml): All active VDPs, dealerships, hubs, collections, and guides.`,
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
