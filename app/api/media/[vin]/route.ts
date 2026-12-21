import { getVehicleBySlugOrVin } from "@/lib/db/repository";
import { renderVehicleStudioSvg } from "@/lib/media/vehicle-svg";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ vin: string }> }
) {
  const { vin } = await context.params;
  const url = new URL(request.url);
  const angle = url.searchParams.get("angle") || "exterior-front";
  const cleanVin = vin.replace(/\.svg$/i, "");

  const vehicle = await getVehicleBySlugOrVin(cleanVin);
  if (!vehicle) {
    return new Response("Not Found", { status: 404 });
  }

  const svg = renderVehicleStudioSvg(vehicle, angle);
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
