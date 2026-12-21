import type { Metadata } from "next";
import Link from "next/link";
import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { VehicleCard } from "@/components/VehicleCard";
import { searchInventory } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages } from "@/lib/seo/landing-pages";
import {
  buildBreadcrumbJsonLdNode,
  buildItemListJsonLd,
} from "@/lib/seo/schema";
import type { SearchFilters, VehicleCondition } from "@/lib/types";

export const dynamic = "force-dynamic";

type RawSearchParams = Record<string, string | string[] | undefined>;

function pickStr(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function parseFilters(sp: RawSearchParams): SearchFilters {
  const maxPriceRaw = pickStr(sp.maxPrice);
  const conditionRaw = pickStr(sp.condition);
  const sortRaw = pickStr(sp.sort);

  return {
    q: pickStr(sp.q)?.trim() || undefined,
    dealership: pickStr(sp.dealership) || undefined,
    condition:
      conditionRaw === "new" || conditionRaw === "cpo" || conditionRaw === "used"
        ? (conditionRaw as VehicleCondition)
        : undefined,
    make: pickStr(sp.make) || undefined,
    bodyStyle: pickStr(sp.bodyStyle) || undefined,
    drivetrain: pickStr(sp.drivetrain) || undefined,
    fuelType: pickStr(sp.fuelType) || undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) || undefined : undefined,
    sort:
      sortRaw === "price_asc" ||
      sortRaw === "price_desc" ||
      sortRaw === "mileage_asc" ||
      sortRaw === "year_desc" ||
      sortRaw === "savings_desc"
        ? sortRaw
        : "featured",
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasQueryFilters = Object.keys(sp).some((k) => Boolean(pickStr(sp[k])));

  return {
    title: "Unified Vehicle Inventory in Perrysburg, OH | Buick, GMC, VW, Volvo & Used",
    description:
      "Search combined live inventory across all Perrysburg Auto Mall dealerships: Cronin Buick GMC, Volkswagen of Perrysburg, Volvo Cars of Perrysburg, and Pre-Owned & Commercial.",
    alternates: {
      canonical: `${SITE_CONFIG.domain}/inventory`,
    },
    // Index-bloat protection: arbitrary multi-filter query URLs are noindex, follow
    robots: hasQueryFilters
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const result = await searchInventory(filters);
  const facetPages = getFacetPages();

  const hasAnyFilter = Boolean(
    filters.q ||
      filters.dealership ||
      filters.condition ||
      filters.make ||
      filters.bodyStyle ||
      filters.drivetrain ||
      filters.fuelType ||
      filters.maxPrice
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildItemListJsonLd(
              "Perrysburg Auto Mall Unified Inventory",
              result.vehicles
            ),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              { name: "Inventory", url: `${SITE_CONFIG.domain}/inventory` },
            ]),
          ],
        }}
      />

      {/* Breadcrumbs & Header */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>{" "}
        / <span className="font-semibold text-slate-800">All Inventory</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            Unified Perrysburg Auto Mall Inventory
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Showing{" "}
            <strong className="text-slate-950">{result.total}</strong>{" "}
            VIN-verified vehicles across Cronin Buick GMC, Volkswagen, Volvo,
            and Pre-Owned &amp; Commercial.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {facetPages.slice(0, 4).map((p) => (
            <Link
              key={p.slug}
              href={`/inventory/${p.slug}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-700"
            >
              {p.h1.split("in Perrysburg")[0].replace("—", "").trim()}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* SSR Filter Sidebar (pure HTML GET form — zero JS required for crawlers or shoppers) */}
        <aside className="lg:col-span-3">
          <form
            action="/inventory"
            method="GET"
            className="sticky top-28 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                <SlidersHorizontal className="h-4 w-4 text-sky-600" />
                <span>Filter All Dealerships</span>
              </div>
              {hasAnyFilter && (
                <Link
                  href="/inventory"
                  className="text-xs font-semibold text-sky-700 hover:underline"
                >
                  Reset
                </Link>
              )}
            </div>

            <div>
              <label
                htmlFor="q"
                className="block text-xs font-semibold text-slate-700"
              >
                AI / Keyword Search
              </label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="q"
                  name="q"
                  defaultValue={filters.q ?? ""}
                  placeholder="AWD under 35k, Sierra, XC90..."
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="dealership"
                className="block text-xs font-semibold text-slate-700"
              >
                Dealership Rooftop
              </label>
              <select
                id="dealership"
                name="dealership"
                defaultValue={filters.dealership ?? ""}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All 4 Campus Dealerships</option>
                {result.facets.dealerships.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({d.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="condition"
                className="block text-xs font-semibold text-slate-700"
              >
                Condition
              </label>
              <select
                id="condition"
                name="condition"
                defaultValue={filters.condition ?? ""}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Conditions</option>
                <option value="new">New</option>
                <option value="cpo">Certified Pre-Owned (CPO)</option>
                <option value="used">Pre-Owned</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="make"
                className="block text-xs font-semibold text-slate-700"
              >
                Make
              </label>
              <select
                id="make"
                name="make"
                defaultValue={filters.make ?? ""}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Makes</option>
                {result.facets.makes.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.value} ({m.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="bodyStyle"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Body Style
                </label>
                <select
                  id="bodyStyle"
                  name="bodyStyle"
                  defaultValue={filters.bodyStyle ?? ""}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Any</option>
                  {result.facets.bodyStyles.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.value} ({b.count})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="drivetrain"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Drivetrain
                </label>
                <select
                  id="drivetrain"
                  name="drivetrain"
                  defaultValue={filters.drivetrain ?? ""}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Any</option>
                  <option value="AWD/4WD">AWD / 4WD</option>
                  <option value="AWD">AWD</option>
                  <option value="4WD">4WD</option>
                  <option value="FWD">FWD</option>
                  <option value="RWD">RWD</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="fuelType"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Fuel / EV
                </label>
                <select
                  id="fuelType"
                  name="fuelType"
                  defaultValue={filters.fuelType ?? ""}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Any</option>
                  <option value="electrified">All EV &amp; Hybrid</option>
                  <option value="Electric">Electric (EV)</option>
                  <option value="Plug-In Hybrid">Plug-In Hybrid</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Gasoline">Gasoline</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="maxPrice"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Max Price
                </label>
                <select
                  id="maxPrice"
                  name="maxPrice"
                  defaultValue={filters.maxPrice ? String(filters.maxPrice) : ""}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">No Limit</option>
                  <option value="25000">Under $25,000</option>
                  <option value="30000">Under $30,000</option>
                  <option value="40000">Under $40,000</option>
                  <option value="55000">Under $55,000</option>
                  <option value="70000">Under $70,000</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="sort"
                className="block text-xs font-semibold text-slate-700"
              >
                Sort Order
              </label>
              <select
                id="sort"
                name="sort"
                defaultValue={filters.sort ?? "featured"}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="featured">Featured &amp; Price Drops</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="mileage_asc">Mileage: Lowest First</option>
                <option value="year_desc">Year: Newest First</option>
                <option value="savings_desc">Biggest Savings off MSRP</option>
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-sky-600"
            >
              <Filter className="h-4 w-4" />
              <span>Apply Filters</span>
            </button>
          </form>
        </aside>

        {/* Results Grid */}
        <section className="lg:col-span-9">
          {result.vehicles.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-xl font-bold text-slate-950">
                No exact matches found
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Try clearing one of your filters or broadening your price range
                to see all live Perrysburg Auto Mall inventory.
              </p>
              <Link
                href="/inventory"
                className="mt-5 inline-flex rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-500"
              >
                Reset All Filters
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result.vehicles.map((vehicle) => (
                <VehicleCard key={vehicle.vin} vehicle={vehicle} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
