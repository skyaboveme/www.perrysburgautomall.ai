import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BatteryCharging, ShieldCheck, Wrench, Zap } from "lucide-react";
import { EvOwnershipCalculator } from "@/components/EvOwnershipCalculator";
import { JsonLd } from "@/components/JsonLd";
import { VehicleCard } from "@/components/VehicleCard";
import { formatDollars } from "@/lib/ai/enrichment";
import { searchInventory } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
  buildItemListJsonLd,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "EV & Hybrid Ownership Matrix for Perrysburg & Toledo, OH | Volvo Recharge, EX40, EX30 & VW ID.4",
  description:
    "Compare live electric and plug-in hybrid SUVs at Perrysburg Auto Mall: winter heat-pump range, Toledo Edison home charging costs, DC fast-charging times, and factory EV service.",
  alternates: { canonical: `${SITE_CONFIG.domain}/ev-hybrid` },
};

const EV_FAQS = [
  {
    question:
      "Which electric and plug-in hybrid vehicles perform best in Toledo and Perrysburg winters?",
    answer:
      "Our dual-motor AWD Volvo EX40 and EX30 EVs include built-in winter heat pumps and battery pre-conditioning, while the AWD VW ID.4 Pro S delivers 263 miles of EPA range. For zero winter range anxiety on long trips, the 455-hp Volvo XC60 and XC90 T8 Plug-In Hybrids cover 32-35 miles on electricity daily with a gas engine for highway travel.",
  },
  {
    question:
      "Where can I service my Volvo or Volkswagen EV high-voltage battery in Perrysburg, OH?",
    answer:
      "Perrysburg Auto Mall operates factory-certified High-Voltage EV service bays and an OEM-certified EV collision shop right on campus at 26875 North Dixie Highway.",
  },
];

export default async function EvHybridMatrixPage() {
  const res = await searchInventory({ fuelType: "electrified" });
  const plugInAndEv = res.vehicles.filter(
    (v) => v.fuelType === "Electric" || v.fuelType === "Plug-In Hybrid"
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildItemListJsonLd(
              "Perrysburg Auto Mall EV & Hybrid Matrix",
              res.vehicles
            ),
            buildFaqJsonLdNode(EV_FAQS),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: "EV & Hybrid Ownership Matrix",
                url: `${SITE_CONFIG.domain}/ev-hybrid`,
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
          EV &amp; Hybrid Ownership Matrix
        </span>
      </nav>

      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
          <BatteryCharging className="h-3.5 w-3.5" />
          <span>
            {res.total} Live Electrified Vehicles · Volvo Recharge, EX40/EX30
            &amp; VW ID.4
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Northwest Ohio EV &amp; Plug-In Hybrid Ownership Matrix
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Real numbers for Perrysburg and Toledo drivers: compare all-electric
          vs. plug-in hybrid range, winter heat-pump engineering, home charging
          costs at Ohio utility rates, and local factory high-voltage EV service.
        </p>
      </header>

      {/* Interactive Calculator + EV Service Retention Card */}
      <section className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <EvOwnershipCalculator />
        </div>
        <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Lifecycle EV Support in Perrysburg</span>
            </div>
            <h2 className="mt-3 text-xl font-bold text-slate-950">
              Factory High-Voltage Service &amp; Certified EV Collision
            </h2>
            <p className="mt-2 text-xs leading-6 text-slate-600">
              Buying an EV or plug-in hybrid is only half the equation—our
              Perrysburg campus houses dedicated High-Voltage EV lifts,
              factory-trained Volvo &amp; VW battery specialists, and an
              OEM-certified EV aluminum body shop.
            </p>
          </div>
          <div className="mt-6 space-y-2.5">
            <Link
              href="/service-parts"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-600"
            >
              <Wrench className="h-4 w-4" />
              Book $129 EV High-Voltage Health Check
            </Link>
            <Link
              href="/collision"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              <Zap className="h-4 w-4 text-sky-600" />
              OEM EV Collision Capabilities
            </Link>
          </div>
        </aside>
      </section>

      {/* Side-by-Side Live EV & PHEV Comparison Table (High AI Citability) */}
      <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">
          Live In-Stock Plug-In Hybrid &amp; All-Electric Comparison Matrix
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Every row reflects a verified VIN currently on the Perrysburg Auto Mall lot.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 pr-4">Model &amp; Trim</th>
                <th className="py-3 pr-4">Powertrain</th>
                <th className="py-3 pr-4">EV Range</th>
                <th className="py-3 pr-4">Winter AWD</th>
                <th className="py-3 pr-4">Charging / Fuel</th>
                <th className="py-3 pr-4">Campus Price</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plugInAndEv.map((v) => (
                <tr key={v.vin} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-4 font-bold text-slate-950">
                    <div>
                      {v.year} {v.make} {v.model}
                    </div>
                    <div className="font-normal text-slate-500">{v.trim}</div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                      {v.fuelType}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 font-bold text-sky-700">
                    {v.evRangeMiles ? `${v.evRangeMiles} mi EPA` : "Mild Hybrid"}
                  </td>
                  <td className="py-3.5 pr-4 font-semibold">{v.drivetrain}</td>
                  <td className="py-3.5 pr-4 text-slate-600">
                    {v.fuelType === "Electric"
                      ? "DC Fast 10–80% ~28 min · Level 2 Overnight"
                      : "120V/240V Overnight + 530 mi Total Gas/EV"}
                  </td>
                  <td className="py-3.5 pr-4 font-extrabold text-slate-950">
                    {formatDollars(v.salePriceCents)}
                  </td>
                  <td className="py-3.5">
                    <Link
                      href={`/vehicles/${v.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
                    >
                      Inspect <ArrowRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Electrified Vehicles Grid */}
      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-slate-950">
          All In-Stock EV, Plug-In Hybrid &amp; Mild-Hybrid Models ({res.total})
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {res.vehicles.map((v) => (
            <VehicleCard key={v.vin} vehicle={v} />
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">
          Northwest Ohio EV &amp; Hybrid FAQs
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {EV_FAQS.map((faq, idx) => (
            <div key={idx} className="rounded-xl bg-slate-50 p-4">
              <h3 className="text-sm font-bold text-slate-950">
                {faq.question}
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-slate-600">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
