import { getVehicleBySlugOrVin, recordOutboundClick } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ vin: string }> }
) {
  const { vin } = await context.params;
  const vehicle = await getVehicleBySlugOrVin(vin);
  if (!vehicle) {
    return Response.redirect(new URL("/inventory", request.url), 302);
  }

  const target = new URL(vehicle.dealerVdpUrl);
  target.searchParams.set("utm_source", "perrysburgautomall.ai");
  target.searchParams.set("utm_medium", "referral");
  target.searchParams.set("utm_campaign", "vdp_handoff");
  target.searchParams.set("utm_content", vehicle.stockNumber);

  await recordOutboundClick({
    id: `clk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    vin: vehicle.vin,
    dealershipId: vehicle.dealershipId,
    targetUrl: target.toString(),
    referrer: request.headers.get("referer") ?? undefined,
    utmSource: "perrysburgautomall.ai",
    createdAt: new Date().toISOString(),
  });

  return Response.redirect(target.toString(), 302);
}
