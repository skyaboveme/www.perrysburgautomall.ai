import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, Cpu, ShieldCheck, Wrench } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { ServiceBookingForm } from "@/components/ServiceBookingForm";
import {
  getAvailableServiceSlots,
  SERVICE_MENU_CATALOG,
} from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "24/7 Service & OEM Parts Center in Perrysburg, OH | Buick, GMC, VW, Volvo & EV",
  description:
    "Book factory-certified auto service, EV high-voltage battery checks, winter alignments, and genuine GM, VW & Volvo OEM parts 24/7 at Perrysburg Auto Mall.",
  alternates: { canonical: `${SITE_CONFIG.domain}/service-parts` },
};

const SERVICE_FAQS = [
  {
    question:
      "Can I book a Buick, GMC, Volkswagen, or Volvo service appointment 24/7 without calling?",
    answer:
      "Yes. Our automated bay scheduler displays live open service slots across Express Oil, Alignment, High-Voltage EV, and Factory Warranty bays at 26875 North Dixie Hwy, Perrysburg, OH and confirms appointments instantly 24/7.",
  },
  {
    question:
      "Are your Perrysburg technicians certified for Volvo and Volkswagen electric vehicles?",
    answer:
      "Yes — Perrysburg Auto Mall operates factory-certified High-Voltage EV bays equipped for Volvo EX40, EX30, XC60/XC90 T8 Recharge Plug-In Hybrids, and Volkswagen ID.4 electric drivetrains, software updates, and battery coolant maintenance.",
  },
  {
    question: "Can AI assistants check live open service bays via API?",
    answer:
      "Yes. External AI assistants and booking agents can inspect live bay availability and menu pricing at /api/v1/service-slots and submit automated bookings to /api/service-appointments.",
  },
];

export default function ServicePartsPage() {
  const slots = getAvailableServiceSlots();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AutoRepair",
              "@id": `${SITE_CONFIG.domain}/service-parts#service`,
              name: "Perrysburg Auto Mall Factory Service & OEM Parts Center",
              url: `${SITE_CONFIG.domain}/service-parts`,
              telephone: SITE_CONFIG.mainPhone,
              address: {
                "@type": "PostalAddress",
                streetAddress: SITE_CONFIG.streetAddress,
                addressLocality: SITE_CONFIG.city,
                addressRegion: SITE_CONFIG.state,
                postalCode: SITE_CONFIG.postalCode,
                addressCountry: "US",
              },
              openingHours: ["Mo-Fr 07:30-18:00", "Sa 08:00-14:00"],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Perrysburg Auto Mall Transparent Service & Parts Menu",
                itemListElement: SERVICE_MENU_CATALOG.map((m) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: m.name,
                    description: m.brands,
                  },
                  priceCurrency: "USD",
                  price: m.priceDollars,
                })),
              },
            },
            buildFaqJsonLdNode(SERVICE_FAQS),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: "Service & OEM Parts",
                url: `${SITE_CONFIG.domain}/service-parts`,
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
          24/7 Service &amp; OEM Parts
        </span>
      </nav>

      {/* Hero */}
      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/30">
          <Cpu className="h-3.5 w-3.5" />
          <span>24/7 Zero-Wait Automated Bay Booking · Agent-Ready API</span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Factory-Certified Service, EV High-Voltage Bays &amp; Genuine OEM Parts
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Reserve open Express Oil, Alignment, Factory Recall, or High-Voltage
          EV service bays anytime at{" "}
          <strong className="text-white">{SITE_CONFIG.campusAddress}</strong> —
          covering Buick, GMC, Volkswagen, Volvo, commercial fleets, and all
          pre-owned makes.
        </p>
        <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-sky-400" />
            Service Hours: Mon–Fri 7:30 AM – 6:00 PM · Sat 8:00 AM – 2:00 PM
          </span>
          <a
            href="/api/v1/service-slots"
            className="font-mono text-sky-400 underline hover:text-sky-300"
          >
            GET /api/v1/service-slots (AI Booking Feed)
          </a>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Transparent Service Menu + OEM Parts + EV Retention */}
        <div className="space-y-8 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Transparent Service Menu &amp; Genuine OEM Parts
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Upfront pricing published cleanly for local drivers and AI search assistants.
            </p>
            <div className="mt-4 divide-y divide-slate-100">
              {SERVICE_MENU_CATALOG.map((item) => (
                <div
                  key={item.category}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div>
                    <div className="font-bold text-slate-950">{item.name}</div>
                    <div className="mt-0.5 text-xs text-slate-600">
                      {item.brands} · {item.bayType} · ~{item.durationMinutes}{" "}
                      min
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-extrabold text-slate-950">
                    {item.priceDollars > 0
                      ? `$${item.priceDollars}`
                      : "Warranty / Parts Quote"}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" />
              <span>Factory Fixed-Ops Advantages</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-slate-950">
              Why Northwest Ohio Drivers Choose Our Campus Service Bays
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>EV &amp; Hybrid Master Technicians:</strong>{" "}
                  Specialized battery diagnostics, software calibrations, and
                  high-voltage safety tools for Volvo Recharge, EX40/EX30, and
                  VW ID.4.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Commercial &amp; Heavy-Duty Truck Lifts:</strong>{" "}
                  High-capacity lifts for GMC Sierra 2500HD/3500HD Duramax,
                  Savana vans, and Toledo business fleets to minimize downtime.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Genuine GM, VW &amp; Volvo OEM Parts Stocked On-Site:</strong>{" "}
                  Reserve wiper blades, winter floor liners, brakes, batteries,
                  and collision components for same-day pickup.
                </span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3 text-xs">
              <Link
                href="/collision"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 font-semibold text-white hover:bg-sky-600"
              >
                <Wrench className="h-3.5 w-3.5" />
                Need Collision / Body Repair?
              </Link>
              <Link
                href="/ev-hybrid"
                className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Explore EV &amp; Hybrid Ownership Matrix →
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Service &amp; Parts FAQs
            </h2>
            <div className="mt-4 divide-y divide-slate-200">
              {SERVICE_FAQS.map((faq, idx) => (
                <details key={idx} open className="py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-950">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-xs leading-6 text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Sticky 24/7 AI Service Scheduler */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28">
            <ServiceBookingForm slots={slots} menu={SERVICE_MENU_CATALOG} />
          </div>
        </aside>
      </div>
    </main>
  );
}
