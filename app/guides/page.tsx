import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getGuidePages } from "@/lib/seo/landing-pages";

export const metadata: Metadata = {
  title: "Northwest Ohio Car Buying Guides & Model Comparisons",
  description:
    "Factual, live-inventory vehicle comparisons and winter/EV buying guides for Perrysburg, Toledo, Maumee, and Bowling Green drivers.",
  alternates: { canonical: `${SITE_CONFIG.domain}/guides` },
};

export default function GuidesIndexPage() {
  const guides = getGuidePages();
  const facets = getFacetPages();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>{" "}
        / <span className="font-semibold text-slate-800">Buyer Guides</span>
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Perrysburg &amp; Northwest Ohio Car Buying Guides
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Every guide is grounded in live Perrysburg Auto Mall campus inventory
          across Buick, GMC, Volkswagen, Volvo, and Pre-Owned vehicles — built
          to answer real local shopper questions with transparent pricing.
        </p>
      </header>

      <section className="mt-10 grid gap-6 md:grid-cols-3">
        {guides.map((g) => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}`}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-300 hover:shadow-md"
          >
            <span className="w-fit rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-sky-700">
              {g.pageType === "comparison" ? "Comparison" : "Buyer Guide"}
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-950 group-hover:text-sky-700">
              {g.h1}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {g.introCopy}
            </p>
            <span className="mt-auto pt-5 text-xs font-bold text-sky-700">
              Read full guide →
            </span>
          </Link>
        ))}
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-slate-950">
          Curated Local Inventory Collections
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facets.map((f) => (
            <Link
              key={f.slug}
              href={`/inventory/${f.slug}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-300"
            >
              <h3 className="font-bold text-slate-950">{f.h1}</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600 line-clamp-2">
                {f.metaDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
