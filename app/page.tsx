import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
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
  const ts = SITE_CONFIG.trustSignals;

  return (
    <main className="bg-[#F7F7F7]">
      <JsonLd
        data={buildItemListJsonLd(
          "Featured Perrysburg Auto Mall Unified Inventory",
          featuredRes.vehicles
        )}
      />

      {/* HERO SECTION — Warm Sunset Campus Scrim + PerrysburgAutoMall.com 2×2 Ghost Buttons */}
      <section className="relative overflow-hidden bg-[#141414] text-white">
        {/* Sunset amber-charcoal showroom gradient honoring perrysburgautomall.com aerial sunset */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,_rgba(243,111,33,0.34),_rgba(20,20,20,0.82)_58%,_rgba(0,0,0,0.96)_100%)]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-sm border border-[#F36F21]/50 bg-black/60 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FF9B5E]">
            <span>
              {stats.totalActive} Live Campus Vehicles · Buick · GMC ·
              Volkswagen · Volvo · Pre-Owned
            </span>
          </p>

          <h1 className="mx-auto mt-5 max-w-4xl font-pam-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Perrysburg Auto Mall —{" "}
            <span className="text-[#F36F21]">All Four Brands</span>, One
            AI-Powered Campus.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-neutral-200 sm:text-base">
            Compare live new, certified pre-owned, used, commercial, and EV
            inventory at{" "}
            <strong className="text-white">{SITE_CONFIG.campusAddress}</strong>{" "}
            with our transparent{" "}
            <strong className="text-[#FF9B5E]">
              ${ts.docFeeDollars} Ohio doc fee
            </strong>{" "}
            and{" "}
            <strong className="text-white">{ts.ratingValue}★ local rating</strong>
            .
          </p>

          {/* Signature 2×2 Translucent Black Ghost CTAs with 1px white border (mirrors perrysburgautomall.com) */}
          <div className="mx-auto mt-9 grid max-w-2xl grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Link
              href="/inventory?condition=new"
              className="border border-white bg-black/60 px-6 py-4 font-pam-serif text-sm font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21]"
            >
              New Inventory ({stats.newCount})
            </Link>
            <Link
              href="/inventory?condition=used"
              className="border border-white bg-black/60 px-6 py-4 font-pam-serif text-sm font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21]"
            >
              Pre-Owned &amp; CPO ({stats.usedCount + stats.cpoCount})
            </Link>
            <Link
              href="/service-parts"
              className="border border-white bg-black/60 px-6 py-4 font-pam-serif text-sm font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21]"
            >
              Schedule 24/7 Service
            </Link>
            <Link
              href="/compare"
              className="border border-white bg-black/60 px-6 py-4 font-pam-serif text-sm font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21]"
            >
              Compare All 4 Brands
            </Link>
          </div>
        </div>
      </section>

      {/* SIGNATURE "I'M INTERESTED IN" WHITE SEARCH & FILTER BOX (mirrors perrysburgautomall.com) */}
      <section className="mx-auto -mt-8 relative z-10 max-w-5xl px-4 sm:px-6">
        <form
          action="/inventory"
          method="GET"
          className="border border-neutral-300 bg-white p-6 shadow-lg sm:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-pam-serif text-2xl font-bold text-black">
              I&apos;m interested in
            </h2>
            <span className="text-xs font-semibold text-neutral-500">
              Search all 4 rooftops in plain English or exact filters
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  name="q"
                  type="search"
                  placeholder='Try "AWD SUV under $35k", "3-row", "Duramax", "Volvo PHEV"...'
                  className="w-full border border-neutral-300 bg-neutral-50 py-2.5 pl-10 pr-3 text-sm text-black placeholder:text-neutral-400 focus:border-[#F36F21] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <select
              name="condition"
              aria-label="Vehicle Condition"
              className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:border-[#F36F21] focus:outline-none"
            >
              <option value="">Any Type (New / CPO / Used)</option>
              <option value="new">New Inventory</option>
              <option value="cpo">Certified Pre-Owned</option>
              <option value="used">Pre-Owned</option>
            </select>

            <select
              name="make"
              aria-label="Vehicle Make"
              className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:border-[#F36F21] focus:outline-none"
            >
              <option value="">Any Make</option>
              <option value="GMC">GMC</option>
              <option value="Buick">Buick</option>
              <option value="Volkswagen">Volkswagen</option>
              <option value="Volvo">Volvo</option>
              <option value="Ford">Ford</option>
              <option value="Chevrolet">Chevrolet</option>
              <option value="Toyota">Toyota</option>
              <option value="Honda">Honda</option>
            </select>

            <select
              name="bodyStyle"
              aria-label="Body Style"
              className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:border-[#F36F21] focus:outline-none"
            >
              <option value="">Any Body Style</option>
              <option value="SUV">SUV</option>
              <option value="Truck">Truck</option>
              <option value="Commercial Van">Commercial Van</option>
              <option value="Sedan">Sedan</option>
              <option value="Wagon">Wagon</option>
              <option value="Hatchback">Hatchback</option>
            </select>

            <select
              name="maxPrice"
              aria-label="Max Price"
              className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:border-[#F36F21] focus:outline-none"
            >
              <option value="">Any Price</option>
              <option value="25000">Under $25,000</option>
              <option value="30000">Under $30,000</option>
              <option value="40000">Under $40,000</option>
              <option value="55000">Under $55,000</option>
              <option value="75000">Under $75,000</option>
            </select>

            <Link
              href="/inventory"
              className="inline-flex items-center justify-center border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-neutral-800 transition hover:bg-neutral-100"
            >
              All Filters ({stats.totalActive})
            </Link>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-black px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#F36F21]"
            >
              <span>Search</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>

      {/* SIGNATURE PURE-BLACK "BROWSE BY ROOFTOP & CATEGORY" BAND (mirrors perrysburgautomall.com) */}
      <section className="mt-14 bg-black py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-pam-serif text-3xl font-bold text-white sm:text-4xl">
              Browse Campus Dealerships &amp; Categories
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              One Perrysburg campus at 26875 North Dixie Highway — four
              distinct inventories unified in real time.
            </p>
          </div>

          {/* Monochrome Pill Tabs matching perrysburgautomall.com */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            {facetPages.map((p, idx) => (
              <Link
                key={p.slug}
                href={`/inventory/${p.slug}`}
                className={`rounded-full px-4 py-1.5 transition ${
                  idx === 0
                    ? "bg-[#F36F21] text-white"
                    : "bg-[#2E2E2E] text-neutral-200 hover:bg-[#4B4B4B] hover:text-white"
                }`}
              >
                {p.h1.split("in Perrysburg")[0].replace("—", "").trim()}
              </Link>
            ))}
          </div>

          {/* 4 Dealership Cards */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.byDealership.map(({ dealership, count, startingPrice }) => (
              <Link
                key={dealership.id}
                href={`/dealerships/${dealership.slug}`}
                className="group flex flex-col rounded-lg border border-neutral-800 bg-[#181818] p-6 transition hover:border-[#F36F21] hover:bg-[#202020]"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-white"
                    style={{ backgroundColor: dealership.accentColor }}
                  >
                    <Building2 className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs font-bold text-neutral-200">
                    {count} In Stock
                  </span>
                </div>
                <h3 className="mt-4 font-pam-serif text-lg font-bold text-white group-hover:text-[#FF9B5E]">
                  {dealership.name}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-neutral-400">
                  {dealership.tagline}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-neutral-800 pt-4 text-xs">
                  <span className="text-neutral-400">
                    From{" "}
                    <strong className="text-white">
                      {formatDollars(startingPrice * 100)}
                    </strong>
                  </span>
                  <span className="font-bold text-[#F36F21] underline-offset-4 group-hover:underline">
                    Browse →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/inventory"
              className="font-pam-serif text-sm font-semibold text-white underline decoration-[#F36F21] underline-offset-8 hover:text-[#FF9B5E]"
            >
              View All {stats.totalActive} Unified Vehicles
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED VEHICLES ON CRISP WHITE (mirrors perrysburgautomall.com) */}
      <section className="bg-white py-16 border-b border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F36F21]">
              VIN-Verified · Transparent ${ts.docFeeDollars} Ohio Doc Fee
            </p>
            <h2 className="mt-1.5 font-pam-serif text-3xl font-bold text-black sm:text-4xl">
              Featured Vehicles
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRes.vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.vin} vehicle={vehicle} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/inventory"
              className="inline-flex items-center gap-2 bg-black px-7 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#F36F21]"
            >
              <span>Filter All {stats.totalActive} Vehicles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SIGNATURE #4B4B4B CHARCOAL "WHY CHOOSE US" 2×2 VALUE CARD (mirrors perrysburgautomall.com) */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="rounded-2xl bg-[#4B4B4B] px-6 py-12 text-white shadow-md sm:px-12">
          <h2 className="text-center font-pam-serif text-3xl font-bold text-white">
            Why Choose Perrysburg Auto Mall
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-neutral-200">
            Four decades serving Wood &amp; Lucas County — now backed by
            real-time AI inventory, transparent pricing, and 24/7 digital
            convenience.
          </p>

          <div className="mt-10 grid divide-y divide-white/20 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="grid divide-y divide-white/20">
              <Link
                href="/trust-transparency"
                className="group flex items-start gap-4 p-6 transition hover:bg-black/15"
              >
                <Award className="mt-1 h-8 w-8 shrink-0 text-[#FF9B5E]" />
                <div>
                  <h3 className="font-pam-serif text-lg font-bold text-white group-hover:text-[#FF9B5E]">
                    Fair, Honest Pricing · ${ts.docFeeDollars} Ohio Doc Fee
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-neutral-200">
                    Grade-{ts.transparencyGrade} pricing transparency,{" "}
                    {ts.ratingValue}★ rating across{" "}
                    {ts.reviewCount.toLocaleString()}+ local reviews, and $0
                    mandatory junk add-ons.
                  </p>
                </div>
              </Link>
              <Link
                href="/service-parts"
                className="group flex items-start gap-4 p-6 transition hover:bg-black/15"
              >
                <Wrench className="mt-1 h-8 w-8 shrink-0 text-[#FF9B5E]" />
                <div>
                  <h3 className="font-pam-serif text-lg font-bold text-white group-hover:text-[#FF9B5E]">
                    24/7 Automated Service Bays &amp; OEM Collision
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-neutral-200">
                    Book Express Oil, Alignment, or Volvo/VW High-Voltage EV
                    bays anytime—plus our OEM-certified Volvo &amp; EV Collision
                    Center.
                  </p>
                </div>
              </Link>
            </div>

            <div className="grid divide-y divide-white/20">
              <Link
                href="/commercial-fleet"
                className="group flex items-start gap-4 p-6 transition hover:bg-black/15"
              >
                <Truck className="mt-1 h-8 w-8 shrink-0 text-[#FF9B5E]" />
                <div>
                  <h3 className="font-pam-serif text-lg font-bold text-white group-hover:text-[#FF9B5E]">
                    Commercial Trucks, Upfits &amp; Section 179 Fleet
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-neutral-200">
                    Instant Section 179 tax write-off calculator and ready-to-work
                    GMC Sierra HD, Savana vans, and Ford Transit AWD stock.
                  </p>
                </div>
              </Link>
              <Link
                href="/ev-hybrid"
                className="group flex items-start gap-4 p-6 transition hover:bg-black/15"
              >
                <Zap className="mt-1 h-8 w-8 shrink-0 text-[#FF9B5E]" />
                <div>
                  <h3 className="font-pam-serif text-lg font-bold text-white group-hover:text-[#FF9B5E]">
                    Northwest Ohio EV &amp; Plug-In Hybrid Specialists
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-neutral-200">
                    Compare {stats.evHybridCount} live Volvo T8 Recharge,
                    EX40/EX30, and VW ID.4 models with real Ohio utility
                    charging math.
                  </p>
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/trust-transparency"
              className="font-pam-serif text-sm font-semibold text-white underline underline-offset-8 hover:text-[#FF9B5E]"
            >
              More About Perrysburg Auto Mall Transparency &amp; Certifications
            </Link>
          </div>
        </div>
      </section>

      {/* SPECIALIZED CAMPUS SERVICE, COLLISION, FLEET & WHOLESALE CARDS */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/compare",
              tag: "4-Brand Conquest",
              title: "Compare Buick, GMC, VW & Volvo",
              desc: "Cross-shop all four factory franchises side-by-side with direct OEM site routing.",
            },
            {
              href: "/collision",
              tag: "Volvo & EV Certified",
              title: "B2B & B2C OEM Collision Center",
              desc: "Aluminum & EV-safe body shop, in-house ADAS calibration & 30-min insurance adjuster fast-track.",
            },
            {
              href: "/wholesale",
              tag: "Dealer & B2B Desk",
              title: "Aged-Unit Wholesale Liquidation",
              desc: "Automated buy-bid intake on 55+ day pre-owned units via web desk or /api/v1/wholesale.",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-[#F36F21]"
            >
              <span className="inline-block rounded-sm bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#F36F21]">
                {item.tag}
              </span>
              <h3 className="mt-3 font-pam-serif text-xl font-bold text-black group-hover:text-[#F36F21]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-neutral-600">
                {item.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* INTERACTIVE AI CONCIERGE */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 rounded-sm bg-[#0B4B6C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B4B6C]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Car Finder &amp; Concierge</span>
            </div>
            <h2 className="mt-3 font-pam-serif text-3xl font-bold tracking-tight text-black">
              Car Shopping Made Effortless Across All Four Rooftops
            </h2>
            <p className="mt-3 text-sm leading-6 text-neutral-600">
              Ask plain-English questions about live campus vehicles, monthly
              payments, Section 179 fleet write-offs, 24/7 service bays, or our
              ${ts.docFeeDollars} Ohio doc fee — grounded strictly in real
              Perrysburg Auto Mall VINs.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-neutral-700">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]" />
                <span>
                  100% live VIN-verified inventory — never hallucinated stock.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F36F21]" />
                <span>
                  Direct ADF/XML routing to Buick GMC, VW, Volvo, or Fleet desks.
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
            <p className="text-xs font-bold uppercase tracking-widest text-[#F36F21]">
              Northwest Ohio Buyer Guides
            </p>
            <h2 className="mt-1 font-pam-serif text-3xl font-bold text-black">
              Local Model Comparisons &amp; Winter Guides
            </h2>
          </div>
          <Link
            href="/guides"
            className="text-sm font-bold text-black underline decoration-[#F36F21] underline-offset-4 hover:text-[#F36F21]"
          >
            All Buyer Guides →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {guidePages.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-[#F36F21]"
            >
              <span className="w-fit rounded-sm bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-neutral-700">
                {guide.pageType === "comparison"
                  ? "Head-to-Head Comparison"
                  : "Local Buyer Guide"}
              </span>
              <h3 className="mt-3 font-pam-serif text-lg font-bold leading-snug text-black group-hover:text-[#F36F21]">
                {guide.h1}
              </h3>
              <p className="mt-2 text-xs leading-6 text-neutral-600 line-clamp-3">
                {guide.introCopy}
              </p>
              <span className="mt-auto pt-4 text-xs font-bold text-black group-hover:text-[#F36F21]">
                Read guide &amp; live stock →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* GET IN TOUCH / HOURS & CAMPUS DIRECTIONS (mirrors perrysburgautomall.com bottom block) */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm lg:p-10">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="font-pam-serif text-3xl font-bold text-black">
                Get in Touch — Visit Perrysburg Auto Mall
              </h2>
              <p className="mt-2 text-2xl font-light text-neutral-600">
                <a
                  href={SITE_CONFIG.mainPhoneHref}
                  className="hover:text-[#F36F21]"
                >
                  {SITE_CONFIG.mainPhone}
                </a>
              </p>
              <p className="mt-3 text-sm leading-6 text-neutral-600">
                Located right off I-75 and US-20 at{" "}
                <strong className="text-black">
                  {SITE_CONFIG.campusAddress}
                </strong>
                , serving {SITE_CONFIG.areaServed.join(", ")}.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-wider">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    SITE_CONFIG.campusAddress
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-black px-5 py-3 text-white transition hover:bg-[#F36F21]"
                >
                  <MapPin className="h-4 w-4" />
                  Get Directions
                </a>
                <Link
                  href="/service-parts"
                  className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-5 py-3 text-black transition hover:bg-neutral-100"
                >
                  Schedule Service
                </Link>
                <Link
                  href="/collision"
                  className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-5 py-3 text-black transition hover:bg-neutral-100"
                >
                  Collision Estimate
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-[#F7F7F7] p-5 text-sm">
              <div className="flex items-center gap-2 font-pam-serif font-bold text-black">
                <Clock className="h-4 w-4 text-[#F36F21]" />
                <span>Campus Sales &amp; Service Hours</span>
              </div>
              <dl className="mt-3 space-y-1.5 text-xs text-neutral-700">
                <div className="flex justify-between">
                  <dt>Mon – Thu (Sales)</dt>
                  <dd className="font-bold text-black">9:00 AM – 8:00 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Friday (Sales)</dt>
                  <dd className="font-bold text-black">9:00 AM – 6:00 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Saturday (Sales)</dt>
                  <dd className="font-bold text-black">9:00 AM – 5:00 PM</dd>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-1.5">
                  <dt>Mon – Fri (Service)</dt>
                  <dd className="font-bold text-black">7:30 AM – 6:00 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Saturday (Service)</dt>
                  <dd className="font-bold text-black">8:00 AM – 2:00 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Sunday</dt>
                  <dd className="font-semibold text-neutral-500">Closed</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
