import Link from "next/link";
import { CAMPUS_DEALERSHIPS, SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getGuidePages } from "@/lib/seo/landing-pages";

export function Footer() {
  const facetPages = getFacetPages();
  const guidePages = getGuidePages();
  const ts = SITE_CONFIG.trustSignals;

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Campus NAP & Trust Entity Column */}
          <div>
            <div className="text-lg font-bold text-white">
              PerrysburgAutoMall<span className="text-sky-400">.AI</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Unified live vehicle inventory, 24/7 factory service, OEM
              collision, and B2B commercial fleet hub — backed by our{" "}
              <strong className="text-emerald-300">
                ${ts.docFeeDollars} Ohio doc fee
              </strong>{" "}
              and{" "}
              <strong className="text-white">
                {ts.ratingValue}★ local rating
              </strong>
              .
            </p>
            <address className="mt-4 not-italic text-sm leading-6 text-slate-300">
              <div className="font-semibold text-white">
                {SITE_CONFIG.campusName}
              </div>
              <div>{SITE_CONFIG.streetAddress}</div>
              <div>
                {SITE_CONFIG.city}, {SITE_CONFIG.state} {SITE_CONFIG.postalCode}
              </div>
              <div className="mt-1">
                <a
                  href={SITE_CONFIG.mainPhoneHref}
                  className="font-semibold text-sky-400 hover:underline"
                >
                  {SITE_CONFIG.mainPhone}
                </a>
              </div>
            </address>
            <p className="mt-3 text-xs text-slate-400">
              Sales: Mon–Thu 9–8 · Fri 9–6 · Sat 9–5 | Service: Mon–Fri 7:30–6 ·
              Sat 8–2
            </p>
          </div>

          {/* Campus Dealerships & Revenue Hubs */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Dealerships &amp; Campus Hubs
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {CAMPUS_DEALERSHIPS.map((d) => (
                <li key={d.id}>
                  <Link
                    href={`/dealerships/${d.slug}`}
                    className="text-slate-300 transition hover:text-sky-400"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-slate-800">
                <Link
                  href="/compare"
                  className="text-slate-300 transition hover:text-sky-400"
                >
                  4-Brand Campus Conquest Compare
                </Link>
              </li>
              <li>
                <Link
                  href="/service-parts"
                  className="text-slate-300 transition hover:text-sky-400"
                >
                  24/7 Factory Service &amp; OEM Parts
                </Link>
              </li>
              <li>
                <Link
                  href="/collision"
                  className="text-slate-300 transition hover:text-sky-400"
                >
                  B2B &amp; B2C OEM Collision Center
                </Link>
              </li>
              <li>
                <Link
                  href="/commercial-fleet"
                  className="text-slate-300 transition hover:text-sky-400"
                >
                  Commercial Fleet &amp; Section 179 Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/ev-hybrid"
                  className="text-emerald-300 transition hover:text-emerald-200"
                >
                  EV &amp; Hybrid Ownership Matrix
                </Link>
              </li>
              <li>
                <Link
                  href="/wholesale"
                  className="text-amber-300 transition hover:text-amber-200"
                >
                  Wholesale &amp; Aged-Unit Liquidation
                </Link>
              </li>
              <li>
                <Link
                  href="/trust-transparency"
                  className="text-sky-400 transition hover:text-sky-300"
                >
                  ${ts.docFeeDollars} Doc Fee &amp; Trust Signals
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Local Searches */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Popular Perrysburg Searches
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {facetPages.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/inventory/${p.slug}`}
                    className="text-slate-300 transition hover:text-sky-400"
                  >
                    {p.h1.split("—")[0].trim()}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Buyer Guides & AI / Machine-Readable Feeds */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Local Guides &amp; AI Agent APIs
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {guidePages.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="text-slate-300 transition hover:text-sky-400"
                  >
                    {g.title.split(":")[0]}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-slate-800 pt-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Crawler, Feed &amp; B2B Endpoints
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-slate-400">
                <a href="/llms.txt" className="hover:text-sky-400">
                  llms.txt
                </a>
                <a href="/llms-full.txt" className="hover:text-sky-400">
                  llms-full.txt
                </a>
                <a href="/sitemap.xml" className="hover:text-sky-400">
                  sitemap.xml
                </a>
                <a
                  href="/feeds/google-vehicles.tsv"
                  className="hover:text-sky-400"
                >
                  Google Vehicles TSV
                </a>
                <a href="/api/v1/vehicles" className="hover:text-sky-400">
                  Inventory API
                </a>
                <a href="/api/v1/wholesale" className="hover:text-sky-400">
                  Wholesale API
                </a>
                <a href="/api/v1/service-slots" className="hover:text-sky-400">
                  Service Slots API
                </a>
                <a
                  href="/api/collision-estimates"
                  className="hover:text-sky-400"
                >
                  Collision API
                </a>
                <a href="/api/v1/trust-signals" className="hover:text-sky-400">
                  Trust Signals API
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs leading-5 text-slate-400">
          <p>{SITE_CONFIG.ohioDisclosure}</p>
          <p className="mt-2 text-slate-500">
            Serving {SITE_CONFIG.areaServed.join(" · ")}. ©{" "}
            {new Date().getFullYear()} {SITE_CONFIG.name}.
          </p>
        </div>
      </div>
    </footer>
  );
}
