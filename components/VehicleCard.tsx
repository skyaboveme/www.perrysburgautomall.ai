import Link from "next/link";
import { ArrowRight, Fuel, Gauge, ShieldCheck, Sparkles } from "lucide-react";
import { formatDollars } from "@/lib/ai/enrichment";
import type { VehicleWithDetails } from "@/lib/types";

export function VehicleCard({ vehicle }: { vehicle: VehicleWithDetails }) {
  const savings = Math.max(0, vehicle.msrpCents - vehicle.salePriceCents);
  const hasPriceDrop =
    vehicle.previousPriceCents &&
    vehicle.previousPriceCents > vehicle.salePriceCents;

  const conditionBadge =
    vehicle.condition === "new"
      ? { label: "New", classes: "bg-sky-50 text-sky-700 ring-sky-600/20" }
      : vehicle.condition === "cpo"
      ? {
          label: "Certified",
          classes: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        }
      : {
          label: "Pre-Owned",
          classes: "bg-slate-100 text-slate-700 ring-slate-600/20",
        };

  const efficiencyText = vehicle.evRangeMiles
    ? `${vehicle.evRangeMiles} mi EV`
    : vehicle.mpgHwy
    ? `${vehicle.mpgCity}/${vehicle.mpgHwy} MPG`
    : vehicle.fuelType;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg">
      <Link
        href={`/vehicles/${vehicle.slug}`}
        className="relative block aspect-[16/9] overflow-hidden bg-slate-900"
      >
        <img
          src={vehicle.media[0]?.sourceUrl ?? `/api/media/${vehicle.vin}`}
          alt={
            vehicle.media[0]?.aiAltText ??
            `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`
          }
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${conditionBadge.classes}`}
          >
            {conditionBadge.label}
          </span>
          {hasPriceDrop && (
            <span className="inline-flex items-center rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-slate-950 shadow-sm">
              Price Drop
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: vehicle.dealership.accentColor }}
            />
            {vehicle.dealership.shortName}
          </span>
          <span className="font-mono text-[11px]">
            STK #{vehicle.stockNumber}
          </span>
        </div>

        <h3 className="mt-2 text-lg font-bold leading-snug text-slate-950">
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="transition hover:text-sky-600"
          >
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Link>
        </h3>
        <p className="text-sm font-medium text-slate-600">{vehicle.trim}</p>

        {/* Price Block */}
        <div className="mt-4 flex items-baseline justify-between border-y border-slate-100 py-3">
          <div>
            <div className="text-2xl font-extrabold tracking-tight text-slate-950">
              {formatDollars(vehicle.salePriceCents)}
            </div>
            {savings >= 50000 && (
              <div className="text-xs font-medium text-emerald-700">
                Save {formatDollars(savings)} off {formatDollars(vehicle.msrpCents)}{" "}
                MSRP
              </div>
            )}
          </div>
          <div className="text-right text-xs text-slate-500">
            <div className="font-semibold text-slate-700">
              {vehicle.drivetrain}
            </div>
            <div>{vehicle.exteriorColor}</div>
          </div>
        </div>

        {/* Spec Pills */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            <span>{vehicle.mileage.toLocaleString()} mi</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5">
            <Fuel className="h-3.5 w-3.5 text-slate-400" />
            <span>{efficiencyText}</span>
          </div>
        </div>

        {/* Verified Highlights */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {vehicle.highlights.slice(0, 3).map((h) => (
            <span
              key={h}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
            >
              {h}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
          >
            <span>View Details &amp; AI Specs</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {vehicle.aiContent.factCheckPassed && (
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              VIN-Verified Listing
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-sky-500" />
              AI Enriched
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
