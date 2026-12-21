import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { AiConciergeWidget } from "@/components/AiConciergeWidget";
import { JsonLd } from "@/components/JsonLd";
import { VehicleCard } from "@/components/VehicleCard";
import { formatDollars } from "@/lib/ai/enrichment";
import { getCampusStats, searchInventory } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getGuidePages } from "@/lib/seo/landing-pages";
import { buildItemListJsonLd } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, featuredRes] = await Promise.all([
    getCampusStats(),
    searchInventory({ sort: "featured", limit: 8 }),
  ]);

  const facetPages = getFacetPages();
  const guidePages = getGuidePages();

  return (
    <main>
      <JsonLd
        data={buildItemListJsonLd(
          "Featured Perrysburg Auto Mall Unified Inventory",
          featuredRes.vehicles
        )}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(14,165,233,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.16),_transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {stats.totalActive} Live Vehicles · 4 Campus Dealerships ·
                Perrysburg, OH
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Every Perrysburg Auto Mall Dealership.{" "}
              <span className="bg-gradient-to-r from-sky-400 to-emerald-300 bg-clip-text text-transparent">
                One AI-Powered Search.
              </span>
            </h1>

            <p className="mt-5 text-base leading-7 text-slate-300 sm:text-lg">
              Compare live new, certified pre-owned, and used inventory across{" "}
              <strong className="text-white">Cronin Buick GMC</strong>,{" "}
              <strong className="text-white">Volkswagen of Perrysburg</strong>,{" "}
              <strong className="text-white">Volvo Cars of Perrysburg</strong>,
              and our{" "}
              <strong className="text-white">Pre-Owned &amp; Commercial</strong>{" "}
              center — all at 26875 North Dixie Highway.
            </p>

            {/* Natural-Language Search Form (SSR GET — works with or without JS) */}
            <form
              action="/inventory"
              method="GET"
              className="mt-8 flex flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  name="q"
                  type="search"
                  placeholder='Try "AWD SUV under $35k", "3-row family", "Duramax diesel", or "Volvo hybrid"...'
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/95 py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-slate-400 shadow-lg focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400"
              >
                <span>Search All Lots</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Local Intent Pills */}
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {facetPages.map((p) => (
                <Link
                  key={p.slug}
                  href={`/inventory/${p.slug}`}
                  className="rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5 font-medium text-slate-300 transition hover:border-sky-500/50 hover:text-white"
                >
                  {p.h1.split("in Perrysburg")[0].replace("—", "").trim()}
                </Link>
              ))}
            </div>
          </div>

          {/* Live Campus Metrics Bar */}
          <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <dt className="text-xs font-medium text-slate-400">
                Unified In-Stock Vehicles
              </dt>
              <dd className="mt-1 text-2xl font-extrabold text-white">
                {stats.totalActive}
              </dd>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {stats.newCount} New · {stats.cpoCount} CPO · {stats.usedCount}{" "}
                Used
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4">
              <dt className="text-xs font-medium text-emerald-300">
                Grade-A Transparency
              </dt>
              <dd className="mt-1 text-2xl font-extrabold text-emerald-400">
                ${SITE_CONFIG.trustSignals.docFeeDollars} Doc Fee
              </dd>
              <p className="mt-0.5 text-[11px] text-slate-300">
                {SITE_CONFIG.trustSignals.ratingValue}★ (
                {SITE_CONFIG.trustSignals.reviewCount.toLocaleString()}+ reviews)
                · $0 Junk Add-Ons
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <dt className="text-xs font-medium text-slate-400">
                EV &amp; Hybrid Lineup
              </dt>
              <dd className="mt-1 text-2xl font-extrabold text-sky-400">
                {stats.evHybridCount} Models
              </dd>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Volvo Recharge, EX40, EX30 &amp; VW ID.4
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <dt className="text-xs font-medium text-slate-400">
                Campus Starting Price
              </dt>
              <dd className="mt-1 text-2xl font-extrabold text-amber-300">
                {formatDollars(stats.minPriceDollars * 100)}
              </dd>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {stats.priceDropCount} Price Drops · Up to{" "}
                {formatDollars(stats.maxPriceDollars * 100)}
              </p>
            </div>
          </dl>
        </div>
      </section>

      {/* FULL-CAMPUS SPECIALIZED HUBS (ALL 7 PILLARS) */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/compare",
              badge: "4-Brand Conquest",
              title: "Compare Buick, GMC, VW & Volvo",
              desc: "Cross-shop all four franchises side-by-side with direct OEM site routing.",
            },
            {
              href: "/service-parts",
              badge: "24/7 Fixed-Ops",
              title: "Automated Service Bays & OEM Parts",
              desc: "Book Express Oil, Alignment, or High-Voltage EV bays 24/7 with zero hold time.",
            },
            {
              href: "/collision",
              badge: "Volvo & EV Certified",
              title: "B2B & B2C OEM Collision Center",
              desc: "Aluminum & EV-safe body shop, in-house ADAS calibration & insurance fast-track.",
            },
            {
              href: "/commercial-fleet",
              badge: "Section 179 Fleet",
              title: "Commercial Trucks, Vans & Tax Estimator",
              desc: "Instant Section 179 tax write-off calculator + ready-to-work contractor upfits.",
            },
            {
              href: "/ev-hybrid",
              badge: "EV Ownership Matrix",
              title: "Northwest Ohio EV & Plug-In Hybrid Hub",
              desc: "Compare winter heat-pump range, Ohio utility charging costs & factory EV service.",
            },
            {
              href: "/trust-transparency",
              badge: "Grade-A · $385 Doc Fee",
              title: "4.7★ Trust & Transparent Pricing",
              desc: "Low $385 Ohio doc fee, zero mandatory add-ons & aged-unit wholesale desk.",
            },
          ].map((hub) => (
            <Link
              key={hub.href}
              href={hub.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
            >
              <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                {hub.badge}
              </span>
              <h2 className="mt-2.5 text-base font-extrabold text-slate-950 group-hover:text-sky-700">
                {hub.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-slate-600">{hub.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4 CAMPUS DEALERSHIPS */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
              One Campus · Four Dealerships
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Shop by Perrysburg Auto Mall Rooftop
            </h2>
          </div>
          <Link
            href="/inventory"
            className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-600"
          >
            View all {stats.totalActive} vehicles <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.byDealership.map(({ dealership, count, startingPrice }) => (
            <Link
              key={dealership.id}
              href={`/dealerships/${dealership.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                  style={{ backgroundColor: dealership.accentColor }}
                >
                  <Building2 className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                  {count} In Stock
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-950 group-hover:text-sky-700">
                {dealership.name}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                {dealership.tagline}
              </p>
              <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 text-xs">
                <span className="text-slate-500">
                  From{" "}
                  <strong className="text-slate-900">
                    {formatDollars(startingPrice * 100)}
                  </strong>
                </span>
                <span className="font-semibold text-sky-700 group-hover:translate-x-0.5 transition">
                  Browse →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED UNIFIED INVENTORY */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
              VIN-Verified &amp; AI Enriched
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Featured Vehicles Across All Dealerships
            </h2>
          </div>
          <Link
            href="/inventory"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            Filter All {stats.totalActive} Vehicles
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredRes.vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.vin} vehicle={vehicle} />
          ))}
        </div>
      </section>

      {/* INTERACTIVE AI CONCIERGE */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800">
              <Bot className="h-3.5 w-3.5" />
              <span>Zero-Hallucination Grounded AI</span>
            </div>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
              Ask Our AI Car Finder Anything About Campus Stock
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Instead of clicking through four separate dealership sites, ask
              plain-English questions and compare verified vehicles across
              Buick, GMC, Volkswagen, Volvo, and Pre-Owned instantly.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  <strong>100% Grounded in Live VINs:</strong> Every price,
                  drivetrain, mileage, and stock number comes directly from our
                  D1 inventory database.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                <span>
                  <strong>Built for Google &amp; AI Search Visibility:</strong>{" "}
                  Full server-side HTML, `Car` + `AutoDealer` JSON-LD, Google
                  Vehicle Feeds, and `/llms.txt` discovery.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Zap className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span>
                  <strong>Direct Dealership Routing:</strong> Schedule a
                  back-to-back test drive with instant ADF/XML CRM routing or
                  open the dealer&apos;s native VDP.
                </span>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-7">
            <AiConciergeWidget />
          </div>
        </div>
      </section>

      {/* LOCAL BUYER GUIDES & COMPARISONS */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Northwest Ohio Car Buying Intelligence
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Local Model Comparisons &amp; Winter Guides
            </h2>
          </div>
          <Link
            href="/guides"
            className="text-sm font-semibold text-sky-700 hover:text-sky-600"
          >
            All Buyer Guides →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {guidePages.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-300 hover:shadow-md"
            >
              <span className="w-fit rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-sky-700">
                {guide.pageType === "comparison"
                  ? "Head-to-Head Comparison"
                  : "Local Buyer Guide"}
              </span>
              <h3 className="mt-3 text-lg font-bold leading-snug text-slate-950 group-hover:text-sky-700">
                {guide.h1}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 line-clamp-3">
                {guide.introCopy}
              </p>
              <span className="mt-auto pt-4 text-xs font-bold text-sky-700">
                Read guide &amp; see live stock →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* CAMPUS LOCATION & LOCAL SEO ENTITY BLOCK */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-extrabold text-slate-950">
                Visit the Perrysburg Auto Mall Campus
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-slate-600">
                Conveniently located off I-75 and US-20 at{" "}
                <strong>{SITE_CONFIG.campusAddress}</strong>, Perrysburg Auto
                Mall serves car, truck, SUV, EV, and commercial fleet buyers
                across {SITE_CONFIG.areaServed.join(", ")}.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    SITE_CONFIG.campusAddress
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 font-semibold text-white hover:bg-sky-600"
                >
                  <MapPin className="h-4 w-4" />
                  Get Directions
                </a>
                <a
                  href={SITE_CONFIG.mainPhoneHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-semibold text-slate-900 hover:bg-slate-100"
                >
                  Call {SITE_CONFIG.mainPhone}
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5 text-sm">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Clock className="h-4 w-4 text-sky-600" />
                <span>Campus Sales Hours</span>
              </div>
              <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <dt>Monday – Thursday</dt>
                  <dd className="font-semibold text-slate-900">
                    9:00 AM – 8:00 PM
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Friday</dt>
                  <dd className="font-semibold text-slate-900">
                    9:00 AM – 6:00 PM
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Saturday</dt>
                  <dd className="font-semibold text-slate-900">
                    9:00 AM – 5:00 PM
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Sunday</dt>
                  <dd className="font-semibold text-slate-500">Closed</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
