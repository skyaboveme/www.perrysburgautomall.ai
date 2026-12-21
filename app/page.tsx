import Link from "next/link";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import {
  InteractiveShowroom,
  type ShowroomVehicle,
} from "@/components/InteractiveShowroom";
import { JsonLd } from "@/components/JsonLd";
import { getAllVehicles, getCampusStats } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { buildItemListJsonLd } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

const HERO_AERIAL_PHOTO =
  "https://pictures.dealer.com/p/perrysburgautomall/1234/faa5f9a4793b417ab13d1bef49151669.png?impolicy=downsize_bkpt&w=1440";

const SPOTLIGHT_BG =
  "https://images.dealer.com/ddc/nada/2020/Model-Selector-Black-Background-992xDesktop.jpg?impolicy=downsize_bkpt&w=1376";

const MODEL_CUTOUTS = [
  {
    label: "Buick Enclave",
    href: "/inventory?make=Buick",
    img: "https://images.dealer.com/ddc/vehicles/2027/Buick/Enclave/SUV/perspective/side-left/2027_24.png?impolicy=resize&w=320",
  },
  {
    label: "GMC Acadia",
    href: "/inventory?make=GMC",
    img: "https://images.dealer.com/ddc/vehicles/2027/GMC/Acadia/SUV/perspective/side-left/2027_24.png?impolicy=resize&w=320",
  },
  {
    label: "VW Atlas",
    href: "/inventory?make=Volkswagen",
    img: "https://images.dealer.com/ddc/vehicles/2027/Volkswagen/Atlas/SUV/perspective/side-left/2027_76.png?impolicy=resize&w=320",
  },
  {
    label: "VW ID.4 EV",
    href: "/ev-hybrid",
    img: "https://images.dealer.com/ddc/vehicles/2026/Volkswagen/ID.4/SUV/perspective/side-left/2026_76.png?impolicy=resize&w=320",
  },
  {
    label: "Volvo XC60",
    href: "/inventory?make=Volvo",
    img: "https://images.dealer.com/ddc/vehicles/2027/Volvo/XC60/SUV/perspective/side-left/2027_76.png?impolicy=resize&w=320",
  },
  {
    label: "Volvo XC90",
    href: "/inventory?make=Volvo",
    img: "https://images.dealer.com/ddc/vehicles/2027/Volvo/XC90/SUV/perspective/side-left/2027_76.png?impolicy=resize&w=320",
  },
  {
    label: "Volvo EX30",
    href: "/ev-hybrid",
    img: "https://images.dealer.com/ddc/vehicles/2026/Volvo/EX30/SUV/perspective/side-left/2026_74.png?impolicy=resize&w=320",
  },
  {
    label: "Volvo EX90",
    href: "/ev-hybrid",
    img: "https://images.dealer.com/ddc/vehicles/2026/Volvo/EX90/SUV/perspective/side-left/2026_76.png?impolicy=resize&w=320",
  },
];

const CAMPUS_PHOTO_TILES = [
  {
    title: "24/7 Service, Parts & OEM Collision",
    subtitle: "Factory EV bays · Volvo certified body shop",
    href: "/service-parts",
    secondaryHref: "/collision",
    secondaryLabel: "Collision",
    img: "https://images.dealer.com/graphics/Service_and_Parts/service_general_010.jpg?impolicy=downsize_bkpt&w=624",
  },
  {
    title: "Work Trucks & Section 179 Fleet",
    subtitle: "GMC Savana, Cutaway & HD upfits",
    href: "/commercial-fleet",
    img: "https://pictures.dealer.com/p/perrysburgautomall/1234/18f925ba9daf424fb09ce9cd8ec97581.jpg?impolicy=downsize_bkpt&w=1200",
  },
  {
    title: "EV & Plug-In Hybrid Matrix",
    subtitle: "Volvo T8, EX30, EX90 & VW ID.4",
    href: "/ev-hybrid",
    img: "https://pictures.dealer.com/p/perrysburgautomall/1234/05d62b9695d145479b0c869e59489816.jpg?impolicy=downsize_bkpt&w=1200",
  },
  {
    title: "$385 Doc Fee · 4.7★ Transparency",
    subtitle: "Zero mandatory add-ons · Wholesale desk",
    href: "/trust-transparency",
    secondaryHref: "/wholesale",
    secondaryLabel: "Wholesale",
    img: "https://images.dealer.com/graphics/Dealership/paperwork-011.jpg?impolicy=downsize_bkpt&w=624",
  },
];

export default async function HomePage() {
  const [vehicles, stats] = await Promise.all([
    getAllVehicles(),
    getCampusStats(),
  ]);

  const showroomVehicles: ShowroomVehicle[] = vehicles.map((v) => ({
    vin: v.vin,
    slug: v.slug,
    stockNumber: v.stockNumber,
    condition: v.condition,
    year: v.year,
    make: v.make,
    model: v.model,
    trim: v.trim,
    bodyStyle: v.bodyStyle,
    drivetrain: v.drivetrain,
    fuelType: v.fuelType,
    engine: v.engine,
    mpgCity: v.mpgCity,
    mpgHwy: v.mpgHwy,
    evRangeMiles: v.evRangeMiles,
    mileage: v.mileage,
    exteriorColor: v.exteriorColor,
    seatingCapacity: v.seatingCapacity,
    towingCapacityLbs: v.towingCapacityLbs,
    msrpCents: v.msrpCents,
    salePriceCents: v.salePriceCents,
    dealershipSlug: v.dealership.slug,
    dealershipShortName: v.dealership.shortName,
    dealershipAccent: v.dealership.accentColor,
    dealerVdpUrl: v.dealerVdpUrl,
    images: v.media.map((m) => m.sourceUrl),
    section179Eligible: v.section179Eligible,
    semanticTags: v.aiContent.semanticTags,
  }));

  const ts = SITE_CONFIG.trustSignals;

  return (
    <main className="bg-[#F7F7F7]">
      <JsonLd
        data={buildItemListJsonLd(
          "Perrysburg Auto Mall Live Unified Inventory",
          vehicles
        )}
      />

      {/* REAL FULL-BLEED PERRYSBURG AUTO MALL AERIAL HERO */}
      <section className="relative flex min-h-[470px] items-center justify-center overflow-hidden bg-black text-white sm:min-h-[540px]">
        <img
          src={HERO_AERIAL_PHOTO}
          alt="Perrysburg Auto Mall aerial campus view at 26875 North Dixie Highway, Perrysburg, OH"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/40 to-black/75" />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-12 text-center sm:px-6">
          <h1 className="font-pam-serif text-4xl font-bold tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
            Perrysburg Auto Mall
          </h1>
          <p className="mt-2.5 text-sm font-semibold tracking-wide text-white/95 drop-shadow sm:text-base">
            Buick · GMC · Volkswagen · Volvo · Pre-Owned &nbsp;|&nbsp; $
            {ts.docFeeDollars} Ohio Doc Fee · {ts.ratingValue}★
          </p>

          {/* Signature 2×2 Crisp White-Bordered Translucent Ghost Buttons */}
          <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href="#live-inventory"
              className="border border-white bg-black/60 px-6 py-3.5 font-pam-serif text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21] sm:text-sm"
            >
              Shop All Inventory ({stats.totalActive})
            </a>
            <Link
              href="/compare"
              className="border border-white bg-black/60 px-6 py-3.5 font-pam-serif text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21] sm:text-sm"
            >
              Compare All 4 Brands
            </Link>
            <Link
              href="/service-parts"
              className="border border-white bg-black/60 px-6 py-3.5 font-pam-serif text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21] sm:text-sm"
            >
              Schedule 24/7 Service
            </Link>
            <Link
              href="/collision"
              className="border border-white bg-black/60 px-6 py-3.5 font-pam-serif text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-[#F36F21] sm:text-sm"
            >
              OEM Collision Center
            </Link>
          </div>
        </div>
      </section>

      {/* PHOTO-FIRST INTERACTIVE LIVE INVENTORY SHOWROOM (FRONT & CENTER!) */}
      <InteractiveShowroom vehicles={showroomVehicles} />

      {/* REAL BLACK SPOTLIGHT "BROWSE NEW MODELS" CUTOUT STRIP (perrysburgautomall.com) */}
      <section
        className="relative overflow-hidden bg-black py-14 text-white"
        style={{
          backgroundImage: `url(${SPOTLIGHT_BG})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-pam-serif text-2xl font-bold text-white sm:text-3xl">
              Browse by Model
            </h2>
            <Link
              href="/inventory"
              className="text-xs font-bold uppercase tracking-wider text-[#FF9B5E] hover:underline"
            >
              View Full Inventory →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {MODEL_CUTOUTS.map((m) => (
              <Link
                key={m.label}
                href={m.href}
                className="group flex flex-col items-center rounded-lg border border-white/10 bg-black/45 p-3 text-center backdrop-blur-sm transition hover:border-[#F36F21] hover:bg-black/70"
              >
                <img
                  src={m.img}
                  alt={m.label}
                  loading="lazy"
                  className="h-16 w-full object-contain transition duration-300 group-hover:scale-105"
                />
                <span className="mt-2 font-pam-serif text-xs font-semibold text-white group-hover:text-[#FF9B5E]">
                  {m.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CLEAN PHOTO TILES FOR CAMPUS DEPARTMENTS (VISUAL, NOT TEXT-HEAVY) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CAMPUS_PHOTO_TILES.map((tile) => (
            <div
              key={tile.title}
              className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-xl bg-black shadow-md"
            >
              <img
                src={tile.img}
                alt={tile.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="relative z-10 p-5 text-white">
                <h2 className="font-pam-serif text-lg font-bold leading-snug">
                  <Link href={tile.href} className="hover:text-[#FF9B5E]">
                    {tile.title}
                  </Link>
                </h2>
                <p className="mt-1 text-xs text-neutral-300">{tile.subtitle}</p>
                <div className="mt-3 flex items-center gap-3 text-xs font-bold uppercase tracking-wider">
                  <Link
                    href={tile.href}
                    className="inline-flex items-center gap-1 text-[#FF9B5E] hover:text-white"
                  >
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {tile.secondaryHref && (
                    <Link
                      href={tile.secondaryHref}
                      className="text-neutral-300 underline-offset-4 hover:text-white hover:underline"
                    >
                      {tile.secondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CLEAN MINIMAL CAMPUS LOCATION BAR */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-neutral-200 bg-white px-6 py-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a
              href={SITE_CONFIG.mainPhoneHref}
              className="inline-flex items-center gap-2 font-pam-serif text-lg font-bold text-black hover:text-[#F36F21]"
            >
              <Phone className="h-4 w-4 text-[#F36F21]" />
              {SITE_CONFIG.mainPhone}
            </a>
            <span className="inline-flex items-center gap-1.5 text-neutral-700">
              <MapPin className="h-4 w-4 text-[#F36F21]" />
              {SITE_CONFIG.campusAddress}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
              <Clock className="h-4 w-4 text-neutral-400" />
              Mon–Thu 9–8 · Fri 9–6 · Sat 9–5
            </span>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wider">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                SITE_CONFIG.campusAddress
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm bg-black px-4 py-2.5 text-white hover:bg-[#F36F21]"
            >
              Directions
            </a>
            <Link
              href="/dealerships/buick-gmc"
              className="rounded-sm border border-neutral-300 px-3 py-2.5 text-neutral-800 hover:bg-neutral-100"
            >
              Buick GMC
            </Link>
            <Link
              href="/dealerships/volkswagen"
              className="rounded-sm border border-neutral-300 px-3 py-2.5 text-neutral-800 hover:bg-neutral-100"
            >
              VW
            </Link>
            <Link
              href="/dealerships/volvo"
              className="rounded-sm border border-neutral-300 px-3 py-2.5 text-neutral-800 hover:bg-neutral-100"
            >
              Volvo
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
