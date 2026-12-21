import {
  enrichSingleVehicleByVin,
  runInventorySync,
} from "@/lib/db/repository";
import {
  CsvSyndicationAdapter,
  SeedInventoryAdapter,
} from "@/lib/inventory/adapter";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: "sync_seed" | "sync_csv" | "enrich_vin";
      useGemini?: boolean;
      csvText?: string;
      vin?: string;
    };

    if (body.action === "enrich_vin" && body.vin) {
      const result = await enrichSingleVehicleByVin(body.vin);
      if (!result) {
        return Response.json({ error: "VIN not found." }, { status: 404 });
      }
      return Response.json({
        ok: true,
        vin: result.vehicle.vin,
        usedGemini: result.usedGemini,
        modelVersion: result.vehicle.aiContent.modelVersion,
        factCheckPassed: result.vehicle.aiContent.factCheckPassed,
        warning: result.warning,
      });
    }

    if (body.action === "sync_csv" && body.csvText) {
      const adapter = new CsvSyndicationAdapter(body.csvText);
      const syncRun = await runInventorySync(adapter, {
        useGemini: Boolean(body.useGemini),
        geminiLimit: 3,
      });
      return Response.json({ ok: true, syncRun });
    }

    const syncRun = await runInventorySync(new SeedInventoryAdapter(), {
      useGemini: Boolean(body.useGemini),
      geminiLimit: 3,
    });
    return Response.json({ ok: true, syncRun });
  } catch (err) {
    return Response.json(
      {
        error: err instanceof Error ? err.message : "Sync failed.",
      },
      { status: 500 }
    );
  }
}
