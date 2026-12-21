import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { VehicleCard } from "@/components/VehicleCard";
import { searchInventory } from "@/lib/db/repository";
import { SITE_CONFIG } from "@/lib/dealerships";
import { getSeoPageBySlug } from "@/lib/seo/landing-pages";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getSeoPageBySlug(slug);
  if (!guide || guide.pageType === "facet") {
    return { title: "Guide Not Found" };
  }
  return {
    title: guide.title,
    description: guide.metaDescription,
    alternates: {
      canonical: `${SITE_CONFIG.domain}/guides/${guide.slug}`,
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getSeoPageBySlug(slug);
  if (!guide || guide.pageType === "facet") {
    notFound();
  }

  const matching = await searchInventory({ ...guide.filterQuery, limit: 8 });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: guide.h1,
              description: guide.metaDescription,
              dateModified: guide.updatedAt,
              author: {
                "@type": "Organization",
                name: SITE_CONFIG.name,
              },
              publisher: {
                "@id": `${SITE_CONFIG.domain}/#organization`,
              },
            },
            buildFaqJsonLdNode(guide.faqs),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              { name: "Guides", url: `${SITE_CONFIG.domain}/guides` },
              {
                name: guide.h1,
                url: `${SITE_CONFIG.domain}/guides/${guide.slug}`,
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
        <Link href="/guides" className="hover:text-sky-700">
          Guides
        </Link>{" "}
        / <span className="font-semibold text-slate-800">{guide.h1}</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold uppercase text-sky-800">
          {guide.pageType === "comparison"
            ? "Campus Comparison Guide"
            : "Northwest Ohio Buyer Guide"}
        </span>
        <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          {guide.h1}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-700">
          {guide.introCopy}
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {guide.bodySections.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-2xl bg-slate-50 p-5"
            >
              <h2 className="text-lg font-bold text-slate-950">
                {sec.heading}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {/* FAQs */}
        <section className="mt-10 border-t border-slate-200 pt-8">
          <h2 className="text-xl font-bold text-slate-950">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {guide.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <h3 className="font-bold text-slate-950">{faq.question}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </article>

      {/* Live Matching Vehicles */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950">
              Live In-Stock Matches Featured in This Guide ({matching.total})
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              All vehicles below are available for side-by-side comparison at{" "}
              {SITE_CONFIG.campusAddress}.
            </p>
          </div>
          <Link
            href="/inventory"
            className="text-sm font-semibold text-sky-700 hover:underline"
          >
            Browse all inventory →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {matching.vehicles.map((v) => (
            <VehicleCard key={v.vin} vehicle={v} />
          ))}
        </div>
      </section>
    </main>
  );
}
