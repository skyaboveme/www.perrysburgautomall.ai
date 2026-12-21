import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin, Phone } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { VehicleCard } from "@/components/VehicleCard";
import { searchInventory } from "@/lib/db/repository";
import {
  CAMPUS_DEALERSHIPS,
  getDealershipBySlug,
  SITE_CONFIG,
} from "@/lib/dealerships";
import {
  buildBreadcrumbJsonLdNode,
  buildDealershipJsonLd,
  buildItemListJsonLd,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dealership = getDealershipBySlug(slug);
  if (!dealership) return { title: "Dealership Not Found" };

  return {
    title: `${dealership.name} Inventory in Perrysburg, OH`,
    description: dealership.description,
    alternates: {
      canonical: `${SITE_CONFIG.domain}/dealerships/${dealership.slug}`,
    },
  };
}

export default async function DealershipHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dealership = getDealershipBySlug(slug);
  if (!dealership) notFound();

  const res = await searchInventory({ dealership: dealership.slug });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildDealershipJsonLd(dealership, res.total),
            buildItemListJsonLd(`${dealership.name} Inventory`, res.vehicles),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: dealership.name,
                url: `${SITE_CONFIG.domain}/dealerships/${dealership.slug}`,
              },
            ]),
          ],
        }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/inventory" className="hover:text-sky-700">
          Inventory
        </Link>{" "}
        / <span className="font-semibold text-slate-800">{dealership.name}</span>
      </nav>

      {/* Dealership Hero Banner */}
      <section className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: dealership.accentColor }}
              />
              <span>
                Perrysburg Auto Mall Campus · {res.total} Live Vehicles
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {dealership.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              {dealership.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sky-400" />
                {SITE_CONFIG.campusAddress}
              </span>
              <a
                href={SITE_CONFIG.mainPhoneHref}
                className="inline-flex items-center gap-1.5 font-semibold text-sky-300 hover:underline"
              >
                <Phone className="h-4 w-4" />
                {dealership.phone}
              </a>
              <a
                href={dealership.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-300"
              >
                Official Dealer Site <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 lg:col-span-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Brands Carried Here
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {dealership.brands.map((b) => (
                  <span
                    key={b}
                    className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-100"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-5 border-t border-slate-800 pt-3 text-xs text-slate-400">
              Also on this campus:{" "}
              {CAMPUS_DEALERSHIPS.filter((d) => d.slug !== dealership.slug).map(
                (other, i) => (
                  <span key={other.id}>
                    {i > 0 && " · "}
                    <Link
                      href={`/dealerships/${other.slug}`}
                      className="text-sky-400 hover:underline"
                    >
                      {other.shortName}
                    </Link>
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Live Inventory Grid + Dealership Direct Lead Form */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="text-2xl font-extrabold text-slate-950">
            Live Inventory at {dealership.name} ({res.total})
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {res.vehicles.map((v) => (
              <VehicleCard key={v.vin} vehicle={v} />
            ))}
          </div>
        </div>
        <aside className="lg:col-span-4">
          <div className="sticky top-28">
            <LeadCaptureForm
              dealershipId={dealership.id}
              dealershipName={dealership.name}
            />
          </div>
        </aside>
      </div>
    </main>
  );
}
