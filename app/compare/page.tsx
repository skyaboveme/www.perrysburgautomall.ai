import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Layers, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { formatDollars } from "@/lib/ai/enrichment";
import { getAllVehicles } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { buildBreadcrumbJsonLdNode } from "@/lib/seo/schema";
import type { VehicleWithDetails } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Compare Buick, GMC, Volkswagen & Volvo Side-by-Side | Perrysburg Auto Mall Conquest Hub",
  description:
    "Cross-brand comparison hub for Perrysburg & Toledo shoppers: compare new Buick, GMC, Volkswagen, and Volvo models on one ultra-fast page with direct OEM VDP handoff.",
  alternates: { canonical: `${SITE_CONFIG.domain}/compare` },
};

function renderComparisonTable(
  title: string,
  subtitle: string,
  vehicles: VehicleWithDetails[]
) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-extrabold text-slate-950">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-3 pr-4">Franchise &amp; Model</th>
              <th className="py-3 pr-4">MSRP</th>
              <th className="py-3 pr-4">Campus Price (+$385 Doc)</th>
              <th className="py-3 pr-4">Drivetrain / Power</th>
              <th className="py-3 pr-4">Efficiency / Tow</th>
              <th className="py-3">Pre-Qualified Handoff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((v) => (
              <tr key={v.vin} className="hover:bg-slate-50">
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: v.dealership.accentColor }}
                    />
                    <span className="font-bold text-slate-950">
                      {v.year} {v.make} {v.model}
                    </span>
                  </div>
                  <div className="text-slate-500">
                    {v.trim} · {v.dealership.shortName}
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-slate-500">
                  {formatDollars(v.msrpCents)}
                </td>
                <td className="py-3.5 pr-4 font-extrabold text-slate-950">
                  {formatDollars(v.salePriceCents)}
                </td>
                <td className="py-3.5 pr-4">
                  <div className="font-semibold text-slate-800">
                    {v.drivetrain}
                  </div>
                  <div className="text-slate-500">{v.engine}</div>
                </td>
                <td className="py-3.5 pr-4 text-slate-700">
                  {v.evRangeMiles
                    ? `${v.evRangeMiles} mi EV`
                    : v.mpgHwy
                    ? `${v.mpgCity}/${v.mpgHwy} MPG`
                    : v.fuelType}
                  {v.towingCapacityLbs
                    ? ` · ${v.towingCapacityLbs.toLocaleString()} lb tow`
                    : ""}
                </td>
                <td className="py-3.5">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/vehicles/${v.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1.5 font-semibold text-white hover:bg-sky-600"
                    >
                      Details <ArrowRight className="h-3 w-3" />
                    </Link>
                    <a
                      href={`/go/${v.vin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      OEM Site <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function CompareBrandsPage() {
  const all = await getAllVehicles();
  const newOnly = all.filter((v) => v.condition === "new");

  const threeRowSuvs = newOnly.filter((v) =>
    ["Acadia", "Enclave", "Atlas", "XC90", "Yukon"].includes(v.model)
  );
  const compactAwdSuvs = newOnly.filter((v) =>
    ["Terrain", "Encore GX", "Envision", "Taos", "Tiguan", "XC40", "XC60"].includes(
      v.model
    )
  );
  const trucksAndCommercial = newOnly.filter(
    (v) => v.bodyStyle === "Truck" || v.bodyStyle === "Commercial Van"
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: "4-Brand Campus Compare & OEM Routing",
                url: `${SITE_CONFIG.domain}/compare`,
              },
            ]),
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>{" "}
        /{" "}
        <span className="font-semibold text-slate-800">
          Compare All 4 Campus Brands
        </span>
      </nav>

      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/30">
          <Layers className="h-3.5 w-3.5" />
          <span>
            Cross-Brand Conquest Hub · Compliance-Safe OEM Handoff
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Compare Buick, GMC, Volkswagen &amp; Volvo Side-by-Side
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Shop all four factory franchises at{" "}
          <strong className="text-white">{SITE_CONFIG.campusAddress}</strong> on
          one ultra-fast matrix—then click straight into each franchise&apos;s
          official OEM listing with verified MSRP separation and our transparent{" "}
          <strong className="text-emerald-300">$385 Ohio doc fee</strong>.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>
            OEM-Compliant: Factory MSRP clearly separated from campus pricing ·
            Direct UTM-tracked OEM VDP routing
          </span>
        </div>
      </header>

      <div className="mt-10 space-y-10">
        {renderComparisonTable(
          "3-Row Family SUVs: GMC Acadia & Yukon vs. Buick Enclave vs. VW Atlas vs. Volvo XC90",
          "Compare all four campus brands' flagship 6- and 7-passenger SUVs in stock today.",
          threeRowSuvs
        )}
        {renderComparisonTable(
          "Compact & Midsize Crossovers: Buick vs. GMC Terrain vs. VW Taos/Tiguan vs. Volvo XC40/XC60",
          "Side-by-side AWD traction, highway MPG, and campus pricing across every crossover segment.",
          compactAwdSuvs
        )}
        {renderComparisonTable(
          "New GMC Trucks & Commercial Vans (Sierra 1500, 2500HD, 3500HD, Canyon & Savana)",
          "Professional Grade towing, Duramax diesel torque, and Section 179 commercial readiness.",
          trucksAndCommercial
        )}
      </div>
    </main>
  );
}
