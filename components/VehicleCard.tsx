import Link from "next/link";
import { ArrowRight, Fuel, Gauge, ShieldCheck } from "lucide-react";
import { formatDollars } from "@/lib/ai/enrichment";
import { SITE_CONFIG } from "@/lib/dealerships";
import type { VehicleWithDetails } from "@/lib/types";

export function VehicleCard({ vehicle }: { vehicle: VehicleWithDetails }) {
  const savings = Math.max(0, vehicle.msrpCents - vehicle.salePriceCents);
  const hasPriceDrop =
    vehicle.previousPriceCents &&
    vehicle.previousPriceCents > vehicle.salePriceCents;

  const conditionBadge =
    vehicle.condition === "new"
      ? { label: "New", classes: "bg-black text-white" }
      : vehicle.condition === "cpo"
      ? { label: "Certified", classes: "bg-[#0B4B6C] text-white" }
      : { label: "Pre-Owned", classes: "bg-[#4B4B4B] text-white" };

  const efficiencyText = vehicle.evRangeMiles
    ? `${vehicle.evRangeMiles} mi EV`
    : vehicle.mpgHwy
    ? `${vehicle.mpgCity}/${vehicle.mpgHwy} MPG`
    : vehicle.fuelType;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-md">
      <Link
        href={`/vehicles/${vehicle.slug}`}
        className="relative block aspect-[16/9] overflow-hidden bg-neutral-900"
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
            className={`inline-flex items-center rounded-sm px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${conditionBadge.classes}`}
          >
            {conditionBadge.label}
          </span>
          {hasPriceDrop && (
            <span className="inline-flex items-center rounded-sm bg-[#F36F21] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
              Price Drop
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-800">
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

        <h3 className="mt-2 font-pam-serif text-lg font-bold leading-snug text-black">
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="transition hover:text-[#F36F21]"
          >
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Link>
        </h3>
        <p className="text-xs font-medium text-neutral-600">{vehicle.trim}</p>

        {/* Signature Horizontal Rules Price Block (mirrors perrysburgautomall.com) */}
        <div className="mt-4 flex items-baseline justify-between border-y border-neutral-200 py-3">
          <div>
            <div className="font-pam-serif text-2xl font-bold tracking-tight text-black">
              {formatDollars(vehicle.salePriceCents)}
            </div>
            {savings >= 50000 ? (
              <div className="text-[11px] font-semibold text-[#F36F21]">
                Save {formatDollars(savings)} off{" "}
                {formatDollars(vehicle.msrpCents)} MSRP
              </div>
            ) : (
              <div className="text-[11px] text-neutral-500">
                +${SITE_CONFIG.trustSignals.docFeeDollars} Ohio Doc Fee · $0
                Add-Ons
              </div>
            )}
          </div>
          <div className="text-right text-xs text-neutral-500">
            <div className="font-bold text-neutral-800">
              {vehicle.drivetrain}
            </div>
            <div className="max-w-[110px] truncate">{vehicle.exteriorColor}</div>
          </div>
        </div>

        {/* Spec Pills */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs text-neutral-700">
          <div className="flex items-center gap-1.5 rounded bg-neutral-100 px-2.5 py-1.5">
            <Gauge className="h-3.5 w-3.5 text-neutral-500" />
            <span>{vehicle.mileage.toLocaleString()} mi</span>
          </div>
          <div className="flex items-center gap-1.5 rounded bg-neutral-100 px-2.5 py-1.5">
            <Fuel className="h-3.5 w-3.5 text-neutral-500" />
            <span>{efficiencyText}</span>
          </div>
        </div>

        {/* Verified Highlights */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {vehicle.highlights.slice(0, 3).map((h) => (
            <span
              key={h}
              className="rounded-sm border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
            >
              {h}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#F36F21]"
          >
            <span>View Details &amp; Specs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {vehicle.aiContent.factCheckPassed && (
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-neutral-400">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0B4B6C]" />
              VIN-Verified Stock
            </span>
            <span>Perrysburg, OH</span>
          </div>
        )}
      </div>
    </article>
  );
}
