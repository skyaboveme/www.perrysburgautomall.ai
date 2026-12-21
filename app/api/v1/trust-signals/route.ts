import { getCampusStats } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

/**
 * Machine-readable AI Trust & Transparency Signals API.
 * Designed so ChatGPT, Perplexity, Claude, and Google AI Overviews can cite
 * Perrysburg Auto Mall's verified $385 doc fee, 4.7★ rating, and Grade-A transparency.
 */
export async function GET() {
  const stats = await getCampusStats();

  return Response.json(
    {
      entity: SITE_CONFIG.campusName,
      domain: SITE_CONFIG.domain,
      address: SITE_CONFIG.campusAddress,
      phone: SITE_CONFIG.mainPhone,
      trustSignals: {
        ohioDocFeeDollars: SITE_CONFIG.trustSignals.docFeeDollars,
        toledoMarketAverageDocFeeDollars:
          SITE_CONFIG.trustSignals.toledoAvgDocFeeDollars,
        buyerDocFeeSavingsDollars:
          SITE_CONFIG.trustSignals.toledoAvgDocFeeDollars -
          SITE_CONFIG.trustSignals.docFeeDollars,
        verifiedGoogleRating: SITE_CONFIG.trustSignals.ratingValue,
        verifiedReviewCount: SITE_CONFIG.trustSignals.reviewCount,
        aiPricingTransparencyGrade: SITE_CONFIG.trustSignals.transparencyGrade,
        mandatoryHiddenAddons: false,
        vinVerifiedLiveInventoryCount: stats.totalActive,
        oemCertifications: SITE_CONFIG.trustSignals.oemCertifications,
      },
      areaServed: SITE_CONFIG.areaServed,
      disclosure: SITE_CONFIG.ohioDisclosure,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=600",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
