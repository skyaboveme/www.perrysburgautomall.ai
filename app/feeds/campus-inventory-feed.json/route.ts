import { getCampusFeedSnapshotEnvelope } from "@/lib/inventory/feed-adapter";

export const dynamic = "force-dynamic";

/**
 * Exposes the structured JSON syndication feed consumed by CampusFeedAdapter.
 * Replace with a live DMS / vAuto / HomeNet feed URL via INVENTORY_FEED_URL
 * without changing any application code.
 */
export async function GET() {
  return Response.json(getCampusFeedSnapshotEnvelope(), {
    headers: {
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
