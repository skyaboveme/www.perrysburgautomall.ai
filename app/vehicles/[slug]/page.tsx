import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Check,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AiConciergeWidget } from "@/components/AiConciergeWidget";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { VehicleCard } from "@/components/VehicleCard";
import { formatDollars } from "@/lib/ai/enrichment";
import { calculateMonthlyPayment } from "@/lib/ai/assistant";
import {
  getSimilarVehicles,
  getVehicleBySlugOrVin,
} from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { buildVehicleJsonLd } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicleBySlugOrVin(slug);
  if (!vehicle) {
    return { title: "Vehicle Not Found" };
  }

  const priceStr = formatDollars(vehicle.salePriceCents);
  const cond =
    vehicle.condition === "new"
      ? "New"
      : vehicle.condition === "cpo"
      ? "Certified Pre-Owned"
      : "Used";

  return {
    title: `${cond} ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim} (${priceStr}) in Perrysburg, OH`,
    description: `${vehicle.aiContent.editorialSummary.slice(0, 155)}...`,
    alternates: {
      canonical: `${SITE_CONFIG.domain}/vehicles/${vehicle.slug}`,
    },
    robots:
      vehicle.status === "sold"
        ? { index: false, follow: true }
        : { index: true, follow: true },
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlugOrVin(slug);
  if (!vehicle) {
    notFound();
  }

  const similar = await getSimilarVehicles(vehicle, 4);
  const savings = Math.max(0, vehicle.msrpCents - vehicle.salePriceCents);
  const priceDollars = Math.round(vehicle.salePriceCents / 100);
  const estMonthly = calculateMonthlyPayment(priceDollars);
  const fullTitle = `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`;
  const condLabel =
    vehicle.condition === "new"
      ? "New"
      : vehicle.condition === "cpo"
      ? "Certified Pre-Owned"
      : "Pre-Owned";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd data={buildVehicleJsonLd(vehicle)} />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
      >
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>
        <span>/</span>
        <Link href="/inventory" className="hover:text-sky-700">
          Inventory
        </Link>
        <span>/</span>
        <Link
          href={`/dealerships/${vehicle.dealership.slug}`}
          className="hover:text-sky-700"
        >
          {vehicle.dealership.shortName}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{fullTitle}</span>
      </nav>

      {/* Sold Banner (clean lifecycle handling without soft-404) */}
      {vehicle.status === "sold" && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>This vehicle has been sold.</strong> Browse similar in-stock{" "}
          {vehicle.make} and {vehicle.bodyStyle} models currently on the
          Perrysburg Auto Mall lot below.
        </div>
      )}

      {/* Top Title & Price Header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-bold text-sky-800">
              {condLabel}
            </span>
            <Link
              href={`/dealerships/${vehicle.dealership.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: vehicle.dealership.accentColor }}
              />
              {vehicle.dealership.name}
            </Link>
            <span className="font-mono text-xs text-slate-500">
              Stock #{vehicle.stockNumber} · VIN {vehicle.vin}
            </span>
          </div>
          <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {fullTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {vehicle.exteriorColor} Exterior · {vehicle.interiorColor} Interior
            · {vehicle.mileage.toLocaleString()} Miles · Perrysburg, OH
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Perrysburg Auto Mall Price
          </div>
          <div className="text-4xl font-extrabold tracking-tight text-slate-950">
            {formatDollars(vehicle.salePriceCents)}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:justify-end">
            {savings >= 50000 && (
              <span className="font-bold text-emerald-700">
                Save {formatDollars(savings)} off{" "}
                {formatDollars(vehicle.msrpCents)} MSRP
              </span>
            )}
            <span className="text-slate-500">
              Est. ~${estMonthly.toLocaleString()}/mo*
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Visuals, Specs, Grounded AI Copy, FAQs */}
        <div className="space-y-8 lg:col-span-8">
          {/* Studio Gallery */}
          <div className="space-y-3">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
              <img
                src={vehicle.media[0]?.sourceUrl}
                alt={vehicle.media[0]?.aiAltText}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {vehicle.media.map((m) => (
                <div
                  key={m.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900"
                >
                  <img
                    src={m.sourceUrl}
                    alt={m.aiAltText}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Grounded AI Editorial Overview */}
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>VIN-Verified AI Vehicle Overview</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <ShieldCheck className="h-4 w-4" />
                  Fact-Checked
                </span>
                <a
                  href={`/vehicles/${vehicle.slug}/md`}
                  className="inline-flex items-center gap-1 text-sky-700 hover:underline"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Markdown Spec
                </a>
              </div>
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-950">
              {vehicle.aiContent.headline}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-700">
              {vehicle.aiContent.editorialSummary}
            </p>

            <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-900">
              Why This {vehicle.model} Fits Perrysburg &amp; Toledo Drivers
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
              {vehicle.aiContent.localFitBullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">
              <strong className="text-slate-900">
                Cross-Campus Comparison Note:{" "}
              </strong>
              {vehicle.aiContent.comparisonNotes}
            </div>
          </article>

          {/* Complete Verified Specifications Table (semantic <dl> for Google & LLMs) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Verified Specifications
            </h2>
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[
                ["VIN", vehicle.vin],
                ["Stock Number", vehicle.stockNumber],
                ["Dealership", vehicle.dealership.name],
                ["Condition", condLabel],
                ["Mileage", `${vehicle.mileage.toLocaleString()} miles`],
                ["Drivetrain", vehicle.drivetrain],
                ["Engine", vehicle.engine],
                ["Transmission", vehicle.transmission],
                ["Fuel Type", vehicle.fuelType],
                [
                  "Fuel Economy / EV Range",
                  vehicle.evRangeMiles
                    ? `${vehicle.evRangeMiles} mi EPA electric range${
                        vehicle.mpgHwy ? ` (${vehicle.mpgCity}/${vehicle.mpgHwy} MPG hybrid)` : ""
                      }`
                    : vehicle.mpgCity && vehicle.mpgHwy
                    ? `${vehicle.mpgCity} City / ${vehicle.mpgHwy} Highway MPG`
                    : "Heavy-Duty / Commercial Exempt",
                ],
                ["Body Style", vehicle.bodyStyle],
                ["Seating Capacity", `${vehicle.seatingCapacity} Passengers`],
                [
                  "Max Towing Capacity",
                  vehicle.towingCapacityLbs
                    ? `${vehicle.towingCapacityLbs.toLocaleString()} lbs`
                    : "See Owner's Manual",
                ],
                ["Exterior Color", vehicle.exteriorColor],
                ["Interior Color", vehicle.interiorColor],
                [
                  "Original MSRP",
                  formatDollars(vehicle.msrpCents),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 py-2"
                >
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="text-right font-semibold text-slate-950">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Verified Features & Equipment */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Key Features &amp; Equipment
            </h2>
            <ul className="mt-4 grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
              {vehicle.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Vehicle-Specific FAQs (AEO / GEO Citability Block) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Frequently Asked Questions About Stock #{vehicle.stockNumber}
            </h2>
            <div className="mt-4 divide-y divide-slate-200">
              {vehicle.aiContent.faqs.map((faq, idx) => (
                <details key={idx} open={idx < 2} className="group py-3.5">
                  <summary className="cursor-pointer list-none font-semibold text-slate-950 flex items-center justify-between gap-3">
                    <span>{faq.question}</span>
                    <span className="text-sky-600 text-lg group-open:rotate-45 transition">
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* VDP-Scoped AI Concierge */}
          <AiConciergeWidget
            contextVin={vehicle.vin}
            contextTitle={fullTitle}
            compact
          />
        </div>

        {/* RIGHT COLUMN: Sticky Hybrid Lead Capture + Dealer Card */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-28 space-y-5">
            <LeadCaptureForm
              vin={vehicle.vin}
              vehicleTitle={fullTitle}
              dealershipId={vehicle.dealership.id}
              dealershipName={vehicle.dealership.name}
              dealerOutboundUrl={`/go/${vehicle.vin}`}
              defaultLeadType={
                vehicle.bodyStyle === "Commercial Van" ? "fleet" : "availability"
              }
            />

            {/* Grade-A Transparent Price Breakdown ($385 Doc Fee + Zero Add-Ons) */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-xs shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase tracking-wide text-emerald-900">
                  Grade-A Price Transparency
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 font-bold text-emerald-800 ring-1 ring-emerald-300">
                  {SITE_CONFIG.trustSignals.ratingValue}★ Rated
                </span>
              </div>
              <dl className="mt-3 space-y-1.5 text-slate-800">
                <div className="flex justify-between">
                  <dt>Verified Campus Price</dt>
                  <dd className="font-bold">
                    {formatDollars(vehicle.salePriceCents)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Ohio Documentary Fee</dt>
                  <dd className="font-bold text-emerald-800">
                    +${SITE_CONFIG.trustSignals.docFeeDollars}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Mandatory Dealer Add-Ons</dt>
                  <dd className="font-bold text-emerald-800">$0</dd>
                </div>
                <div className="flex justify-between border-t border-emerald-200 pt-2 text-sm font-extrabold text-slate-950">
                  <dt>Pre-Tax Campus Subtotal</dt>
                  <dd>
                    {formatDollars(
                      vehicle.salePriceCents +
                        SITE_CONFIG.trustSignals.docFeeDollars * 100
                    )}
                  </dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                {vehicle.section179Eligible && (
                  <Link
                    href="/commercial-fleet"
                    className="rounded-lg bg-slate-950 px-2.5 py-1 font-semibold text-white hover:bg-sky-600"
                  >
                    Section 179 Eligible ({vehicle.gvwrLbs?.toLocaleString()} lb GVWR) →
                  </Link>
                )}
                {vehicle.wholesaleEligible && (
                  <Link
                    href="/wholesale"
                    className="rounded-lg bg-amber-400 px-2.5 py-1 font-bold text-slate-950 hover:bg-amber-300"
                  >
                    Dealer Wholesale Bid Eligible ({vehicle.daysInStock}d) →
                  </Link>
                )}
              </div>
            </div>

            {/* Dealership Campus Info Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
              <div className="font-bold text-slate-950">
                {vehicle.dealership.name}
              </div>
              <p className="mt-1.5 flex items-start gap-2 text-xs text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                <span>{SITE_CONFIG.campusAddress}</span>
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Phone className="h-4 w-4 text-sky-600" />
                <a href={SITE_CONFIG.mainPhoneHref} className="hover:underline">
                  {vehicle.dealership.phone}
                </a>
              </p>
              <p className="mt-3 text-[11px] leading-4 text-slate-400">
                *Illustrative payment based on 10% down, 60 months, 6.49% APR.{" "}
                {SITE_CONFIG.ohioDisclosure}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar In-Stock Vehicles Across Campus */}
      {similar.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-extrabold text-slate-950">
            Compare Similar In-Stock Vehicles on Campus
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Test drive these comparable models back-to-back at{" "}
            {SITE_CONFIG.campusAddress}.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((v) => (
              <VehicleCard key={v.vin} vehicle={v} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
