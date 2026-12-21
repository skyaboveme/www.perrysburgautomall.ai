import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bot, Clock, TrendingDown } from "lucide-react";
import { WholesaleOfferForm } from "@/components/WholesaleOfferForm";
import { formatDollars } from "@/lib/ai/enrichment";
import { getWholesaleEligibleVehicles } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Aged-Unit Wholesale & Automated Liquidation Desk | Perrysburg Auto Mall",
  description:
    "Dealer-to-dealer wholesale desk & machine-readable API (/api/v1/wholesale) for 55+ day aged pre-owned units at Perrysburg Auto Mall. Submit automated buy bids 24/7.",
  alternates: { canonical: `${SITE_CONFIG.domain}/wholesale` },
};

export default async function WholesalePage() {
  const agedUnits = await getWholesaleEligibleVehicles();

  const formUnits = agedUnits.map((v) => ({
    vin: v.vin,
    label: `${v.year} ${v.make} ${v.model} ${v.trim} (STK #${v.stockNumber})`,
    daysInStock: v.daysInStock,
    retailDollars: Math.round(v.salePriceCents / 100),
    floorDollars: v.wholesaleFloorCents
      ? Math.round(v.wholesaleFloorCents / 100)
      : Math.round((v.salePriceCents / 100) * 0.87),
  }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>{" "}
        /{" "}
        <span className="font-semibold text-slate-800">
          Wholesale &amp; Aged-Unit Liquidation Desk
        </span>
      </nav>

      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
          <TrendingDown className="h-3.5 w-3.5" />
          <span>
            {agedUnits.length} Aged Units (55+ Days) · Faster Turn &amp; Gross
            Protection
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Dealer Wholesale &amp; Automated Aged-Unit Liquidation Desk
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Protect retail gross profit and turn 55+ day pre-owned inventory
          faster before auction depreciation hits. Licensed dealers, wholesalers,
          and automated sourcing bots can pull live aged units via{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
            GET /api/v1/wholesale
          </code>{" "}
          and post instant bids to{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">
            POST /api/wholesale/offers
          </code>
          .
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Aged Unit Table */}
        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-950">
                Active Aged Pre-Owned Units ({agedUnits.length})
              </h2>
              <a
                href="/api/v1/wholesale"
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-sky-700 hover:underline"
              >
                <Bot className="h-3.5 w-3.5" />
                JSON Feed
              </a>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {agedUnits.map((v) => {
                const floorCents =
                  v.wholesaleFloorCents ??
                  Math.round(v.salePriceCents * 0.87);
                return (
                  <div
                    key={v.vin}
                    className="flex flex-wrap items-center justify-between gap-4 py-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <Clock className="h-3 w-3" />
                          {v.daysInStock} Days On Lot
                        </span>
                        <span className="font-mono text-xs text-slate-500">
                          STK #{v.stockNumber} · {v.vin}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-950">
                        {v.year} {v.make} {v.model} {v.trim}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {v.mileage.toLocaleString()} mi · {v.drivetrain} ·{" "}
                        {v.exteriorColor}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">
                        Retail: {formatDollars(v.salePriceCents)}
                      </div>
                      <div className="text-lg font-extrabold text-emerald-700">
                        Target Bid: {formatDollars(floorCents)}
                      </div>
                      <Link
                        href={`/vehicles/${v.slug}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                      >
                        Full VDP <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Automated Bid Form */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28">
            <WholesaleOfferForm units={formUnits} />
          </div>
        </aside>
      </div>
    </main>
  );
}
