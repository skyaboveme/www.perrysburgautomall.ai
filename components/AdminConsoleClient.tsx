"use client";

import { useState } from "react";
import { Loader2, RefreshCw, Sparkles, Upload } from "lucide-react";

const SAMPLE_CSV = `vin,stock_number,dealership_slug,condition,year,make,model,trim,body_style,drivetrain,fuel_type,transmission,engine,mileage,ext_color,int_color,msrp,price,vdp_url,features
1GTU9EED9SZ999001,BG26999,buick-gmc,new,2026,GMC,Sierra 1500,SLT 4WD Crew Cab,Truck,4WD,Gasoline,10-Speed Automatic,5.3L EcoTec3 V8,15,Summit White,Jet Black Leather,64500,59890,https://www.buickgmcofperrysburg.com/VehicleDetails/1GTU9EED9SZ999001,MultiPro Tailgate|Heated Leather Seats|ProGrade Trailering|13.4-Inch Google Display`;

export function AdminConsoleClient({ sampleVin }: { sampleVin: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [vinInput, setVinInput] = useState(sampleVin);

  async function runAction(
    label: string,
    payload: Record<string, unknown>
  ) {
    setBusy(label);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string } & Record<string, unknown>;
      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }
      setStatusMsg(JSON.stringify(data, null, 2));
    } catch (err) {
      setStatusMsg(
        `Error: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Sync Seed / Trigger Gemini */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-950">
            Inventory Sync &amp; Grounded Enrichment
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Re-run the pluggable ingestion pipeline against Cloudflare D1 and
            optionally refresh VDP copy with Gemini 3.5 Flash-Lite.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                runAction("seed", { action: "sync_seed", useGemini: false })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy === "seed" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Re-Sync Campus Seed</span>
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                runAction("enrich", {
                  action: "enrich_vin",
                  vin: vinInput,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500 disabled:opacity-50"
            >
              {busy === "enrich" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>Enrich Single VIN</span>
            </button>
          </div>
          <div className="mt-3">
            <label className="block text-[11px] font-semibold text-slate-500">
              Target VIN for Single Re-Enrichment
            </label>
            <input
              value={vinInput}
              onChange={(e) => setVinInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
            />
          </div>
        </div>

        {/* Pluggable CSV Syndication Import Tester */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-950">
            Test vAuto / HomeNet CSV Feed Adapter
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Paste any DMS syndication CSV row below to test live normalization,
            dealership routing, and D1 upsert.
          </p>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-300 p-2.5 font-mono text-[11px]"
          />
          <button
            type="button"
            disabled={busy !== null}
            onClick={() =>
              runAction("csv", {
                action: "sync_csv",
                csvText,
                useGemini: false,
              })
            }
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {busy === "csv" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>Ingest CSV into D1</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs text-sky-300">
          {statusMsg}
        </pre>
      )}
    </div>
  );
}
