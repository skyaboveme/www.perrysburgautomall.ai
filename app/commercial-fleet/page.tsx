import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CheckCircle2, Truck } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { Section179Calculator } from "@/components/Section179Calculator";
import { VehicleCard } from "@/components/VehicleCard";
import { getAllVehicles } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
  buildItemListJsonLd,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Commercial Work Trucks, Cargo Vans & Section 179 Fleet Hub | Perrysburg & Toledo, OH",
  description:
    "Northwest Ohio B2B Commercial & Fleet Hub: instant Section 179 tax write-off calculator, upfit-ready GMC Sierra 2500HD/3500HD, Savana 2500/3500 vans, and Ford Transit AWD.",
  alternates: { canonical: `${SITE_CONFIG.domain}/commercial-fleet` },
};

const UPFIT_PACKAGES = [
  {
    trade: "HVAC, Plumbing & Electrical",
    vehicles: "GMC Savana 2500/3500 · Ford Transit-250 AWD",
    upfit: "Adrian Steel shelving, steel partition bulkhead, ladder rack & 120V inverter",
    leadTime: "In-Stock / 5-Day Upfit",
  },
  {
    trade: "Excavation, Landscaping & Snow Removal",
    vehicles: "GMC Sierra 2500HD / 3500HD Duramax 4WD",
    upfit: "Factory Snow Plow Prep, Knapheide utility body, gooseneck/5th-wheel hitch",
    leadTime: "In-Stock Ready to Work",
  },
  {
    trade: "Regional Delivery & Catering",
    vehicles: "GMC Savana 3500 Cutaway 12-Ft Box Van",
    upfit: "12-ft aluminum dry box, roll-up rear door, E-Track & translucent roof",
    leadTime: "In-Stock Ready to Deliver",
  },
  {
    trade: "Executive / Owner Section 179 (>6,000 lb GVWR)",
    vehicles: "GMC Yukon Denali · Buick Enclave · Volvo XC90",
    upfit: "Heavy SUV >6,000 lb GVWR qualifying for business depreciation",
    leadTime: "Same-Day Delivery",
  },
];

const FLEET_FAQS = [
  {
    question:
      "Which commercial trucks and vans at Perrysburg Auto Mall qualify for Section 179?",
    answer:
      "Every commercial vehicle over 6,000 lbs GVWR—including our GMC Sierra 2500HD, Sierra 3500HD Chassis Cab, GMC Savana 2500/3500 Cargo & Box Vans, Ford Transit-250 AWD, and >6,000 lb GVWR heavy SUVs (GMC Yukon, Buick Enclave, Volvo XC90)—may qualify for Section 179 and bonus depreciation when used >50% for business. Confirm exact deductions with your CPA.",
  },
  {
    question: "Can Northwest Ohio contractors quote multi-vehicle fleet deals online?",
    answer:
      "Yes. Use our Section 179 calculator and submit a single Commercial / Fleet quote request here—your ADF/XML lead routes directly to our Perrysburg Commercial Truck specialist with priority fleet pricing and upfit coordination.",
  },
];

export default async function CommercialFleetPage() {
  const all = await getAllVehicles();
  const commercialUnits = all.filter(
    (v) =>
      v.bodyStyle === "Commercial Van" ||
      v.model.includes("2500") ||
      v.model.includes("3500") ||
      v.bodyStyle === "Truck"
  );
  const sec179Count = all.filter((v) => v.section179Eligible).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildItemListJsonLd(
              "Perrysburg Auto Mall Commercial & Fleet Inventory",
              commercialUnits
            ),
            buildFaqJsonLdNode(FLEET_FAQS),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: "Commercial & Fleet Hub",
                url: `${SITE_CONFIG.domain}/commercial-fleet`,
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
          Commercial &amp; Fleet Hub
        </span>
      </nav>

      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
          <Truck className="h-3.5 w-3.5" />
          <span>
            {commercialUnits.length} Work Trucks &amp; Vans · {sec179Count}{" "}
            Section 179 (&gt;6,000 lb GVWR) Units In Stock
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Northwest Ohio Commercial Truck, Upfit &amp; Section 179 Fleet Hub
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Skip slow dealer forms. Calculate instant Section 179 tax write-offs,
          verify GVWR and upfit readiness, and lock in multi-vehicle contractor
          pricing from Cronin Buick GMC Commercial &amp; Perrysburg Fleet at{" "}
          <strong className="text-white">{SITE_CONFIG.campusAddress}</strong>.
        </p>
      </header>

      {/* Calculator + Fleet Quote Form */}
      <section className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Section179Calculator />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
              <Building2 className="h-4 w-4" />
              <span>Ready-to-Work Upfit Matrix</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-slate-950">
              Turnkey Upfits for Toledo, Perrysburg &amp; Bowling Green Contractors
            </h2>
            <div className="mt-4 divide-y divide-slate-100 text-xs">
              {UPFIT_PACKAGES.map((pkg) => (
                <div key={pkg.trade} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-950">
                      {pkg.trade}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                      {pkg.leadTime}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-sky-700">
                    {pkg.vehicles}
                  </div>
                  <p className="mt-0.5 text-slate-600">{pkg.upfit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-28 space-y-4">
            <LeadCaptureForm
              dealershipId="dlr_buick_gmc"
              dealershipName="Perrysburg Commercial & Fleet Desk"
              defaultLeadType="fleet"
            />
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
              <div className="font-bold text-slate-950">
                Commercial Fleet Priority Benefits
              </div>
              <ul className="mt-2 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Dedicated heavy-duty service bays (minimal business downtime)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Transparent $385 Ohio doc fee—even on fleet purchases
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Direct GM Business Elite &amp; TRAC commercial lease options
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </section>

      {/* Live Commercial & Work Truck Inventory */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-slate-950">
          In-Stock Commercial Vans, HD Trucks &amp; Work Pickups (
          {commercialUnits.length})
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {commercialUnits.map((v) => (
            <VehicleCard key={v.vin} vehicle={v} />
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">
          Commercial &amp; Section 179 FAQs
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {FLEET_FAQS.map((faq, idx) => (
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
