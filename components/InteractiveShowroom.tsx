"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { formatDollars } from "@/lib/ai/enrichment";
import { SITE_CONFIG } from "@/lib/dealerships";

export interface ShowroomVehicle {
  vin: string;
  slug: string;
  stockNumber: string;
  condition: "new" | "cpo" | "used";
  year: number;
  make: string;
  model: string;
  trim: string;
  bodyStyle: string;
  drivetrain: string;
  fuelType: string;
  engine: string;
  mpgCity?: number;
  mpgHwy?: number;
  evRangeMiles?: number;
  mileage: number;
  exteriorColor: string;
  seatingCapacity: number;
  towingCapacityLbs?: number;
  msrpCents: number;
  salePriceCents: number;
  dealershipSlug: string;
  dealershipShortName: string;
  dealershipAccent: string;
  dealerVdpUrl: string;
  images: string[];
  section179Eligible: boolean;
  semanticTags: string[];
}

type FilterKey =
  | "all"
  | "new"
  | "preowned"
  | "buick-gmc"
  | "volkswagen"
  | "volvo"
  | "suv"
  | "truck-van"
  | "ev-hybrid"
  | "under-40k";

function PhotoCard({
  v,
  isCompared,
  onToggleCompare,
}: {
  v: ShowroomVehicle;
  isCompared: boolean;
  onToggleCompare: (vin: string) => void;
}) {
  const [imgIdx, setImgIdx] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const fallback = `/api/media/${v.vin}`;
  const imgs = v.images.length > 0 ? v.images : [fallback];
  const currentSrc = broken[imgIdx] ? fallback : imgs[imgIdx] ?? fallback;

  const savings = Math.max(0, v.msrpCents - v.salePriceCents);
  const eff = v.evRangeMiles
    ? `${v.evRangeMiles} mi EV`
    : v.mpgHwy
    ? `${v.mpgHwy} Hwy MPG`
    : v.fuelType;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition hover:shadow-lg">
      {/* Large Photo-First Media Container with On-Card Photo Switcher */}
      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-900">
        <Link href={`/vehicles/${v.slug}`} className="block h-full w-full">
          <img
            src={currentSrc}
            alt={`${v.year} ${v.make} ${v.model} ${v.trim} in ${v.exteriorColor}`}
            loading="lazy"
            onError={() => setBroken((p) => ({ ...p, [imgIdx]: true }))}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Minimal Condition + Savings Overlay */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex gap-1.5">
          <span
            className={`rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${
              v.condition === "new"
                ? "bg-black/85"
                : v.condition === "cpo"
                ? "bg-[#0B4B6C]/90"
                : "bg-[#4B4B4B]/90"
            }`}
          >
            {v.condition === "cpo" ? "Certified" : v.condition}
          </span>
          {savings >= 200000 && (
            <span className="rounded-sm bg-[#F36F21] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Save {formatDollars(savings)}
            </span>
          )}
        </div>

        {/* Compare Toggle Pill */}
        <button
          type="button"
          onClick={() => onToggleCompare(v.vin)}
          className={`absolute right-2.5 top-2.5 rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-wide shadow transition ${
            isCompared
              ? "bg-[#F36F21] text-white"
              : "bg-white/90 text-neutral-900 hover:bg-black hover:text-white"
          }`}
        >
          {isCompared ? "✓ Comparing" : "+ Compare"}
        </button>

        {/* Multi-Photo Arrows */}
        {imgs.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() =>
                setImgIdx((i) => (i - 1 + imgs.length) % imgs.length)
              }
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white opacity-0 transition hover:bg-black group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setImgIdx((i) => (i + 1) % imgs.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white opacity-0 transition hover:bg-black group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {imgs.slice(0, 4).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIdx ? "w-4 bg-[#F36F21]" : "w-1.5 bg-white/70"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Ultra-Clean Minimal Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] text-neutral-500">
          <span className="font-semibold text-neutral-800">
            {v.dealershipShortName}
          </span>
          <span className="font-mono">#{v.stockNumber}</span>
        </div>

        <h3 className="mt-1 font-pam-serif text-base font-bold leading-snug text-black">
          <Link href={`/vehicles/${v.slug}`} className="hover:text-[#F36F21]">
            {v.year} {v.make} {v.model}
          </Link>
        </h3>
        <p className="truncate text-xs text-neutral-500">{v.trim}</p>

        {/* Price + Single Clean Spec Line */}
        <div className="mt-3 flex items-baseline justify-between border-t border-neutral-200 pt-2.5">
          <span className="font-pam-serif text-xl font-bold text-black">
            {formatDollars(v.salePriceCents)}
          </span>
          <span className="text-[11px] font-medium text-neutral-500">
            {v.drivetrain} · {v.mileage.toLocaleString()} mi
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-600">
          <span className="truncate">{eff}</span>
          <Link
            href={`/vehicles/${v.slug}`}
            className="inline-flex shrink-0 items-center gap-0.5 font-bold text-black hover:text-[#F36F21]"
          >
            Details <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function InteractiveShowroom({
  vehicles,
}: {
  vehicles: ShowroomVehicle[];
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc" | "savings_desc">("featured");
  const [compareVins, setCompareVins] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const counts = useMemo(
    () => ({
      all: vehicles.length,
      new: vehicles.filter((v) => v.condition === "new").length,
      preowned: vehicles.filter((v) => v.condition !== "new").length,
      "buick-gmc": vehicles.filter((v) => v.make === "Buick" || v.make === "GMC").length,
      volkswagen: vehicles.filter((v) => v.make === "Volkswagen").length,
      volvo: vehicles.filter((v) => v.make === "Volvo").length,
      suv: vehicles.filter((v) => v.bodyStyle === "SUV").length,
      "truck-van": vehicles.filter(
        (v) => v.bodyStyle === "Truck" || v.bodyStyle === "Commercial Van"
      ).length,
      "ev-hybrid": vehicles.filter((v) =>
        ["Electric", "Plug-In Hybrid", "Hybrid"].includes(v.fuelType)
      ).length,
      "under-40k": vehicles.filter((v) => v.salePriceCents <= 4000000).length,
    }),
    [vehicles]
  );

  const filtered = useMemo(() => {
    let list = vehicles.filter((v) => {
      switch (filter) {
        case "new":
          return v.condition === "new";
        case "preowned":
          return v.condition !== "new";
        case "buick-gmc":
          return v.make === "Buick" || v.make === "GMC";
        case "volkswagen":
          return v.make === "Volkswagen";
        case "volvo":
          return v.make === "Volvo";
        case "suv":
          return v.bodyStyle === "SUV";
        case "truck-van":
          return v.bodyStyle === "Truck" || v.bodyStyle === "Commercial Van";
        case "ev-hybrid":
          return ["Electric", "Plug-In Hybrid", "Hybrid"].includes(v.fuelType);
        case "under-40k":
          return v.salePriceCents <= 4000000;
        default:
          return true;
      }
    });

    const trimmed = query.trim().toLowerCase();
    if (trimmed) {
      let q = trimmed;
      let maxPrice: number | null = null;
      const underMatch = q.match(/(?:under|below|max)\s*\$?\s*(\d{2,6})(k)?/i);
      if (underMatch) {
        const n = Number(underMatch[1]);
        maxPrice = underMatch[2] || n < 200 ? n * 1000 : n;
        q = q.replace(underMatch[0], " ");
      }
      const wantAwd = /\b(awd|4wd|4x4|winter|snow)\b/.test(q);
      if (wantAwd) q = q.replace(/\b(awd|4wd|4x4|winter|snow)\b/g, " ");
      const want3Row = /\b(3[- ]?row|7[- ]?pass|family)\b/.test(q);
      if (want3Row) q = q.replace(/\b(3[- ]?row|7[- ]?pass|family)\b/g, " ");
      const wantEv = /\b(ev|electric|phev|hybrid)\b/.test(q);
      if (wantEv) q = q.replace(/\b(ev|electric|phev|hybrid)\b/g, " ");

      const stop = new Set(["a", "the", "for", "with", "in", "show", "me", "find", "suvs", "suv", "cars", "car", "perrysburg", "toledo"]);
      const terms = q
        .split(/[^a-z0-9.-]+/)
        .filter((t) => t.length >= 2 && !stop.has(t));

      list = list.filter((v) => {
        if (maxPrice && v.salePriceCents / 100 > maxPrice) return false;
        if (wantAwd && v.drivetrain !== "AWD" && v.drivetrain !== "4WD") return false;
        if (want3Row && v.seatingCapacity < 7) return false;
        if (wantEv && !["Electric", "Plug-In Hybrid", "Hybrid"].includes(v.fuelType)) return false;
        if (terms.length > 0) {
          const hay = `${v.year} ${v.make} ${v.model} ${v.trim} ${v.bodyStyle} ${v.exteriorColor} ${v.engine} ${v.stockNumber} ${v.vin}`.toLowerCase();
          for (const t of terms) {
            if (!hay.includes(t)) return false;
          }
        }
        return true;
      });
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "price_asc") return a.salePriceCents - b.salePriceCents;
      if (sort === "price_desc") return b.salePriceCents - a.salePriceCents;
      if (sort === "savings_desc") {
        return (
          b.msrpCents -
          b.salePriceCents -
          (a.msrpCents - a.salePriceCents)
        );
      }
      // Featured: prioritize multi-photo cars + big savings
      const aScore = (a.images.length > 1 ? 100000 : 0) + (a.msrpCents - a.salePriceCents);
      const bScore = (b.images.length > 1 ? 100000 : 0) + (b.msrpCents - b.salePriceCents);
      return bScore - aScore;
    });
    return sorted;
  }, [vehicles, filter, query, sort]);

  const comparedVehicles = useMemo(
    () =>
      compareVins
        .map((vin) => vehicles.find((v) => v.vin === vin))
        .filter((v): v is ShowroomVehicle => Boolean(v)),
    [compareVins, vehicles]
  );

  function toggleCompare(vin: string) {
    setCompareVins((prev) => {
      if (prev.includes(vin)) return prev.filter((x) => x !== vin);
      if (prev.length >= 3) return [...prev.slice(1), vin];
      return [...prev, vin];
    });
  }

  const tabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: "all", label: "All Vehicles", count: counts.all },
    { key: "new", label: "New", count: counts.new },
    { key: "preowned", label: "Pre-Owned & CPO", count: counts.preowned },
    { key: "buick-gmc", label: "Buick & GMC", count: counts["buick-gmc"] },
    { key: "volkswagen", label: "Volkswagen", count: counts.volkswagen },
    { key: "volvo", label: "Volvo", count: counts.volvo },
    { key: "suv", label: "SUVs", count: counts.suv },
    { key: "truck-van", label: "Trucks & Vans", count: counts["truck-van"] },
    { key: "ev-hybrid", label: "EV & Hybrid", count: counts["ev-hybrid"] },
    { key: "under-40k", label: "Under $40k", count: counts["under-40k"] },
  ];

  return (
    <section id="live-inventory" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Compact AI Smart Filter Bar */}
      <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F36F21]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Smart Search: "AWD under $45k", "3-row", "electric", "GMC truck", "Volvo"...'
              className="w-full rounded-md border border-neutral-300 bg-neutral-50 py-2.5 pl-10 pr-8 text-sm text-black placeholder:text-neutral-400 focus:border-[#F36F21] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort vehicles"
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value as
                    | "featured"
                    | "price_asc"
                    | "price_desc"
                    | "savings_desc"
                )
              }
              className="rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-xs font-semibold text-neutral-800"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="savings_desc">Biggest Savings</option>
            </select>

            <span className="shrink-0 rounded-md bg-neutral-100 px-3 py-2.5 text-xs font-bold text-black">
              {filtered.length} Cars
            </span>
          </div>
        </div>

        {/* One-Click Visual Filter Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === t.key
                  ? "bg-black text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              {t.label}{" "}
              <span
                className={
                  filter === t.key ? "text-[#FF9B5E]" : "text-neutral-400"
                }
              >
                ({t.count})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Photo-First Vehicle Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-lg border border-neutral-200 bg-white p-10 text-center">
          <p className="font-pam-serif text-lg font-bold text-black">
            No exact matches for that search.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="mt-3 rounded-sm bg-black px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#F36F21]"
          >
            Show All {vehicles.length} Vehicles
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((v) => (
            <PhotoCard
              key={v.vin}
              v={v}
              isCompared={compareVins.includes(v.vin)}
              onToggleCompare={toggleCompare}
            />
          ))}
        </div>
      )}

      {/* Floating Side-by-Side Visual Compare Bar */}
      {comparedVehicles.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex w-[94%] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-neutral-700 bg-black/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 overflow-x-auto">
            {comparedVehicles.map((v) => (
              <div
                key={v.vin}
                className="flex shrink-0 items-center gap-2 rounded-lg bg-neutral-900 pr-2"
              >
                <img
                  src={v.images[0] || `/api/media/${v.vin}`}
                  alt={v.model}
                  className="h-9 w-14 rounded-l-lg object-cover"
                />
                <span className="text-xs font-semibold">
                  {v.year} {v.model}
                </span>
                <button
                  type="button"
                  onClick={() => toggleCompare(v.vin)}
                  className="text-neutral-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#F36F21] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#D95B14]"
          >
            <GitCompareArrows className="h-4 w-4" />
            <span>Compare ({comparedVehicles.length})</span>
          </button>
        </div>
      )}

      {/* Instant Side-by-Side Visual Compare Modal */}
      {showCompareModal && comparedVehicles.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#F36F21]" />
                <h3 className="font-pam-serif text-xl font-bold text-black">
                  Side-by-Side Campus Comparison
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {comparedVehicles.map((v) => (
                <div
                  key={v.vin}
                  className="overflow-hidden rounded-lg border border-neutral-200"
                >
                  <img
                    src={v.images[0] || `/api/media/${v.vin}`}
                    alt={`${v.year} ${v.make} ${v.model}`}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-4 text-xs">
                    <div className="font-pam-serif text-base font-bold text-black">
                      {v.year} {v.make} {v.model}
                    </div>
                    <div className="text-neutral-500">{v.trim}</div>
                    <dl className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3">
                      <div className="flex justify-between">
                        <dt className="text-neutral-500">Price</dt>
                        <dd className="font-bold text-black">
                          {formatDollars(v.salePriceCents)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-500">
                          With ${SITE_CONFIG.trustSignals.docFeeDollars} Doc Fee
                        </dt>
                        <dd className="font-bold text-[#F36F21]">
                          {formatDollars(
                            v.salePriceCents +
                              SITE_CONFIG.trustSignals.docFeeDollars * 100
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-500">Drivetrain</dt>
                        <dd className="font-semibold">{v.drivetrain}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-500">Mileage</dt>
                        <dd className="font-semibold">
                          {v.mileage.toLocaleString()} mi
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-500">Powertrain</dt>
                        <dd className="max-w-[140px] truncate font-semibold">
                          {v.engine}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-500">Seating</dt>
                        <dd className="font-semibold">
                          {v.seatingCapacity} Pass
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/vehicles/${v.slug}`}
                        className="flex-1 rounded-sm bg-black py-2 text-center font-bold text-white hover:bg-[#F36F21]"
                      >
                        View VDP
                      </Link>
                      <a
                        href={`/go/${v.vin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-sm border border-neutral-300 px-3 py-2 font-semibold text-neutral-800 hover:bg-neutral-100"
                      >
                        OEM
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
