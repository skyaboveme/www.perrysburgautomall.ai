import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import {
  VehicleFinderApp,
  type AppVehicle,
} from "@/components/VehicleFinderApp";
import { getAllVehicles } from "@/lib/db/repository";
import { buildItemListJsonLd } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

const CAMPUS_PHOTO_STRIP = [
  {
    title: "Visit Campus",
    caption: "26875 N. Dixie Hwy, Perrysburg",
    href: "/trust-transparency",
    img: "https://pictures.dealer.com/p/perrysburgautomall/1234/faa5f9a4793b417ab13d1bef49151669.png?impolicy=downsize_bkpt&w=1440",
  },
  {
    title: "The Wreck Center",
    caption: "23,500 sq. ft. collision · 43+ insurers · lifetime warranty",
    href: "/collision",
    img: "https://pictures.dealer.com/p/perrysburgbodyshop/0763/4c9f012c11d09e8cdd17a0b41bb8afd1x.jpg?impolicy=downsize_bkpt&w=1440",
  },
  {
    title: "Commercial & Fleet",
    caption: "Work vans, HD trucks & Section 179",
    href: "/commercial-fleet",
    img: "https://pictures.dealer.com/p/perrysburgautomall/1234/18f925ba9daf424fb09ce9cd8ec97581.jpg?impolicy=downsize_bkpt&w=1200",
  },
  {
    title: "EV & Plug-In Hybrids",
    caption: "Volvo T8, EX30, EX90 & VW ID.4",
    href: "/ev-hybrid",
    img: "https://pictures.dealer.com/p/perrysburgautomall/1234/05d62b9695d145479b0c869e59489816.jpg?impolicy=downsize_bkpt&w=1200",
  },
];

export default async function HomePage() {
  const vehicles = await getAllVehicles();

  const appVehicles: AppVehicle[] = vehicles.map((v) => ({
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
    transmission: v.transmission,
    engine: v.engine,
    mpgCity: v.mpgCity,
    mpgHwy: v.mpgHwy,
    evRangeMiles: v.evRangeMiles,
    mileage: v.mileage,
    exteriorColor: v.exteriorColor,
    interiorColor: v.interiorColor,
    seatingCapacity: v.seatingCapacity,
    towingCapacityLbs: v.towingCapacityLbs,
    msrpCents: v.msrpCents,
    salePriceCents: v.salePriceCents,
    dealershipId: v.dealership.id,
    dealershipSlug: v.dealership.slug,
    dealershipName: v.dealership.name,
    dealershipShortName: v.dealership.shortName,
    dealerVdpUrl: v.dealerVdpUrl,
    images: v.media.map((m) => m.sourceUrl),
    features: v.features,
    section179Eligible: v.section179Eligible,
  }));

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <JsonLd
        data={buildItemListJsonLd(
          "Perrysburg Auto Mall Live Unified Inventory",
          vehicles
        )}
      />

      {/* APP-FIRST VEHICLE FINDER (Opens straight to "Find your next vehicle.") */}
      <VehicleFinderApp vehicles={appVehicles} />

      {/* QUIET VISUAL CAMPUS STRIP AT THE BOTTOM (Zero Sales Fluff) */}
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAMPUS_PHOTO_STRIP.map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group relative flex aspect-[16/10] items-end overflow-hidden rounded-2xl bg-neutral-900"
            >
              <img
                src={tile.img}
                alt={tile.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="relative z-10 flex w-full items-end justify-between p-4 text-white">
                <div>
                  <div className="text-sm font-semibold">{tile.title}</div>
                  <div className="text-[11px] text-white/80">
                    {tile.caption}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-white/80 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
