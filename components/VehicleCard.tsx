import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatDollars } from "@/lib/ai/enrichment";
import type { VehicleWithDetails } from "@/lib/types";

export function VehicleCard({ vehicle }: { vehicle: VehicleWithDetails }) {
  const savings = Math.max(0, vehicle.msrpCents - vehicle.salePriceCents);

  const conditionBadge =
    vehicle.condition === "new"
      ? { label: "New", classes: "bg-black/85 text-white" }
      : vehicle.condition === "cpo"
      ? { label: "Certified", classes: "bg-[#0B4B6C]/90 text-white" }
      : { label: "Pre-Owned", classes: "bg-[#4B4B4B]/90 text-white" };

  const efficiencyText = vehicle.evRangeMiles
    ? `${vehicle.evRangeMiles} mi EV`
    : vehicle.mpgHwy
    ? `${vehicle.mpgHwy} Hwy MPG`
    : vehicle.fuelType;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition hover:shadow-lg">
      <Link
        href={`/vehicles/${vehicle.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-neutral-900"
      >
        <img
          src={vehicle.media[0]?.sourceUrl ?? `/api/media/${vehicle.vin}`}
          alt={
            vehicle.media[0]?.aiAltText ??
            `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`
          }
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          <span
            className={`rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${conditionBadge.classes}`}
          >
            {conditionBadge.label}
          </span>
          {savings >= 200000 && (
            <span className="rounded-sm bg-[#F36F21] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Save {formatDollars(savings)}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] text-neutral-500">
          <span className="font-semibold text-neutral-800">
            {vehicle.dealership.shortName}
          </span>
          <span className="font-mono">#{vehicle.stockNumber}</span>
        </div>

        <h3 className="mt-1 font-pam-serif text-base font-bold leading-snug text-black">
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="transition hover:text-[#F36F21]"
          >
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Link>
        </h3>
        <p className="truncate text-xs text-neutral-500">{vehicle.trim}</p>

        <div className="mt-3 flex items-baseline justify-between border-t border-neutral-200 pt-2.5">
          <span className="font-pam-serif text-xl font-bold text-black">
            {formatDollars(vehicle.salePriceCents)}
          </span>
          <span className="text-[11px] font-medium text-neutral-500">
            {vehicle.drivetrain} · {vehicle.mileage.toLocaleString()} mi
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-600">
          <span className="truncate">{efficiencyText}</span>
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="inline-flex shrink-0 items-center gap-0.5 font-bold text-black hover:text-[#F36F21]"
          >
            Details <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
