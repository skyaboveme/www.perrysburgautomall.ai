import Link from "next/link";
import { CAMPUS_DEALERSHIPS, SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getGuidePages } from "@/lib/seo/landing-pages";

export function Footer() {
  const facetPages = getFacetPages();
  const guidePages = getGuidePages();
  const ts = SITE_CONFIG.trustSignals;

  return (
    <footer className="mt-20 border-t border-neutral-200 bg-white text-neutral-700">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Official Logo + Campus NAP Entity Column */}
          <div>
            <Link href="/" className="inline-block">
              <img
                src="/images/perrysburg-auto-mall-logo.png"
                alt="Perrysburg Auto Mall — Buick, GMC, Volkswagen, Volvo"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-xs leading-6 text-neutral-600">
              Unified live vehicle inventory, 24/7 factory service, OEM
              collision, and B2B commercial fleet hub — backed by our{" "}
              <strong className="text-neutral-950">
                ${ts.docFeeDollars} Ohio doc fee
              </strong>{" "}
              and{" "}
              <strong className="text-neutral-950">
                {ts.ratingValue}★ local rating
              </strong>
              .
            </p>
            <address className="mt-4 not-italic text-sm leading-6 text-neutral-800">
              <div className="font-pam-serif font-bold text-black">
                {SITE_CONFIG.campusName}
              </div>
              <div>{SITE_CONFIG.streetAddress}</div>
              <div>
                {SITE_CONFIG.city}, {SITE_CONFIG.state} {SITE_CONFIG.postalCode}
              </div>
              <div className="mt-1">
                <a
                  href={SITE_CONFIG.mainPhoneHref}
                  className="font-bold text-[#F36F21] hover:underline"
                >
                  {SITE_CONFIG.mainPhone}
                </a>
              </div>
            </address>
            <p className="mt-3 text-xs text-neutral-500">
              Sales: Mon–Thu 9–8 · Fri 9–6 · Sat 9–5
              <br />
              Service: Mon–Fri 7:30–6 · Sat 8–2
            </p>
          </div>

          {/* Campus Dealerships & Revenue Hubs */}
          <div>
            <h3 className="font-pam-serif text-sm font-bold uppercase tracking-wider text-black">
              Dealerships &amp; Campus Hubs
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {CAMPUS_DEALERSHIPS.map((d) => (
                <li key={d.id}>
                  <Link
                    href={`/dealerships/${d.slug}`}
                    className="text-neutral-700 transition hover:text-[#F36F21]"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
              <li className="border-t border-neutral-200 pt-2">
                <Link
                  href="/compare"
                  className="text-neutral-700 transition hover:text-[#F36F21]"
                >
                  4-Brand Campus Conquest Compare
                </Link>
              </li>
              <li>
                <Link
                  href="/service-parts"
                  className="text-neutral-700 transition hover:text-[#F36F21]"
                >
                  24/7 Factory Service &amp; OEM Parts
                </Link>
              </li>
              <li>
                <Link
                  href="/collision"
                  className="text-neutral-700 transition hover:text-[#F36F21]"
                >
                  B2B &amp; B2C OEM Collision Center
                </Link>
              </li>
              <li>
                <Link
                  href="/commercial-fleet"
                  className="text-neutral-700 transition hover:text-[#F36F21]"
                >
                  Commercial Fleet &amp; Section 179 Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/ev-hybrid"
                  className="text-neutral-700 transition hover:text-[#F36F21]"
                >
                  EV &amp; Hybrid Ownership Matrix
                </Link>
              </li>
              <li>
                <Link
                  href="/wholesale"
                  className="text-neutral-700 transition hover:text-[#F36F21]"
                >
                  Wholesale &amp; Aged-Unit Liquidation
                </Link>
              </li>
              <li>
                <Link
                  href="/trust-transparency"
                  className="font-semibold text-[#F36F21] transition hover:underline"
                >
                  ${ts.docFeeDollars} Doc Fee &amp; Trust Signals
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Local Searches */}
          <div>
            <h3 className="font-pam-serif text-sm font-bold uppercase tracking-wider text-black">
              Popular Perrysburg Searches
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {facetPages.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/inventory/${p.slug}`}
                    className="text-neutral-700 transition hover:text-[#F36F21]"
                  >
                    {p.h1.split("—")[0].trim()}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Buyer Guides & AI / Machine-Readable Feeds */}
          <div>
            <h3 className="font-pam-serif text-sm font-bold uppercase tracking-wider text-black">
              Local Guides &amp; AI Agent APIs
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {guidePages.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="text-neutral-700 transition hover:text-[#F36F21]"
                  >
                    {g.title.split(":")[0]}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-neutral-200 pt-4">
              <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Crawler, Feed &amp; B2B Endpoints
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-neutral-600">
                <a href="/llms.txt" className="hover:text-[#F36F21]">
                  llms.txt
                </a>
                <a href="/llms-full.txt" className="hover:text-[#F36F21]">
                  llms-full.txt
                </a>
                <a href="/sitemap.xml" className="hover:text-[#F36F21]">
                  sitemap.xml
                </a>
                <a
                  href="/feeds/google-vehicles.tsv"
                  className="hover:text-[#F36F21]"
                >
                  Google Vehicles TSV
                </a>
                <a href="/api/v1/vehicles" className="hover:text-[#F36F21]">
                  Inventory API
                </a>
                <a href="/api/v1/wholesale" className="hover:text-[#F36F21]">
                  Wholesale API
                </a>
                <a href="/api/v1/service-slots" className="hover:text-[#F36F21]">
                  Service Slots API
                </a>
                <a
                  href="/api/collision-estimates"
                  className="hover:text-[#F36F21]"
                >
                  Collision API
                </a>
                <a href="/api/v1/trust-signals" className="hover:text-[#F36F21]">
                  Trust Signals API
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Black Compliance Strip (mirrors perrysburgautomall.com framing) */}
      <div className="bg-black text-neutral-400">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs leading-5 sm:px-6">
          <p>{SITE_CONFIG.ohioDisclosure}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-neutral-500">
            <span>
              Serving {SITE_CONFIG.areaServed.join(" · ")}.
            </span>
            <span>
              © {new Date().getFullYear()} {SITE_CONFIG.name} · Powered by
              PerrysburgAutoMall.AI
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
