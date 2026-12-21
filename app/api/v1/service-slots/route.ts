import {
  getAvailableServiceSlots,
  SERVICE_MENU_CATALOG,
} from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

/**
 * Machine-readable 24/7 Service Bay Availability & OEM Parts Menu API
 * Allows ChatGPT, Claude, Siri, and Gemini agents to inspect real-time
 * service slots and book directly via POST /api/service-appointments.
 */
export async function GET() {
  return Response.json(
    {
      provider: `${SITE_CONFIG.campusName} Factory Service & OEM Parts`,
      address: SITE_CONFIG.campusAddress,
      phone: SITE_CONFIG.mainPhone,
      serviceHours: "Mon-Fri 7:30 AM - 6:00 PM, Sat 8:00 AM - 2:00 PM",
      bookingEndpoint: `${SITE_CONFIG.domain}/api/service-appointments`,
      certifiedBrands: ["Buick", "GMC", "Volkswagen", "Volvo", "All Makes"],
      evHighVoltageCertified: true,
      menu: SERVICE_MENU_CATALOG,
      availableSlots: getAvailableServiceSlots(),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
