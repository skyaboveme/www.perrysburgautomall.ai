import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { VehicleCard } from "@/components/VehicleCard";
import { searchInventory } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getSeoPageBySlug } from "@/lib/seo/landing-pages";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
  buildItemListJsonLd,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ facet: string }>;
}): Promise<Metadata> {
  const { facet } = await params;
  const page = getSeoPageBySlug(facet);
  if (!page || page.pageType !== "facet") {
    return { title: "Inventory Category Not Found" };
  }

  const res = await searchInventory(page.filterQuery);
  const meetsThreshold = res.total >= page.minInventoryThreshold;

  return {
    title: page.title,
    description: page.metaDescription,
    alternates: {
      canonical: `${SITE_CONFIG.domain}/inventory/${page.slug}`,
    },
    robots:
      page.isIndexable && meetsThreshold
        ? { index: true, follow: true }
        : { index: false, follow: true },
  };
}

export default async function ProgrammaticFacetPage({
  params,
}: {
  params: Promise<{ facet: string }>;
}) {
  const { facet } = await params;
  const page = getSeoPageBySlug(facet);
  if (!page || page.pageType !== "facet") {
    notFound();
  }

  const res = await searchInventory(page.filterQuery);
  const otherFacets = getFacetPages().filter((p) => p.slug !== page.slug);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildItemListJsonLd(page.h1, res.vehicles),
            buildFaqJsonLdNode(page.faqs),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              { name: "Inventory", url: `${SITE_CONFIG.domain}/inventory` },
              {
                name: page.h1,
                url: `${SITE_CONFIG.domain}/inventory/${page.slug}`,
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
        <Link href="/inventory" className="hover:text-sky-700">
          Inventory
        </Link>{" "}
        / <span className="font-semibold text-slate-800">{page.h1}</span>
      </nav>

      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white">
        <span className="inline-flex rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/30">
          {res.total} Live Matching Vehicles in Perrysburg, OH
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {page.h1}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          {page.introCopy}
        </p>
      </header>

      {/* Live Matching Vehicles */}
      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold text-slate-950">
            In-Stock Vehicles ({res.total})
          </h2>
          <Link
            href="/inventory"
            className="text-sm font-semibold text-sky-700 hover:underline"
          >
            View all campus inventory →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {res.vehicles.map((v) => (
            <VehicleCard key={v.vin} vehicle={v} />
          ))}
        </div>
      </section>

      {/* Editorial Body Copy & FAQs for SEO / AI Citability */}
      <section className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          {page.bodySections.map((sec) => (
            <div key={sec.heading}>
              <h2 className="text-xl font-bold text-slate-950">
                {sec.heading}
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-700">{sec.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-xl font-bold text-slate-950">
            Local Buyer FAQs
          </h2>
          <div className="mt-4 divide-y divide-slate-200">
            {page.faqs.map((faq, i) => (
              <details key={i} open className="py-3">
                <summary className="cursor-pointer font-semibold text-sm text-slate-950">
                  {faq.question}
                </summary>
                <p className="mt-2 text-xs leading-6 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Internal Links to Other Local Categories */}
      <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-100/70 p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          More Perrysburg Auto Mall Collections
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {otherFacets.map((f) => (
            <Link
              key={f.slug}
              href={`/inventory/${f.slug}`}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-400 hover:text-sky-700"
            >
              {f.h1.split("—")[0].trim()}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
