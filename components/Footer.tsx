import Link from "next/link";
import { CAMPUS_DEALERSHIPS, SITE_CONFIG } from "@/lib/dealerships";

export function Footer() {
  const ts = SITE_CONFIG.trustSignals;

  return (
    <footer className="mt-16 border-t border-neutral-200 bg-white text-neutral-600">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div>
            <Link href="/" className="inline-block">
              <img
                src="/images/perrysburg-auto-mall-logo.png"
                alt="Perrysburg Auto Mall"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 text-xs text-neutral-500">
              {SITE_CONFIG.campusAddress} ·{" "}
              <a
                href={SITE_CONFIG.mainPhoneHref}
                className="font-semibold text-neutral-800 hover:text-[#F36F21]"
              >
                {SITE_CONFIG.mainPhone}
              </a>
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              ${ts.docFeeDollars} Ohio Doc Fee · {ts.ratingValue}★ (
              {ts.reviewCount.toLocaleString()}+ reviews) · Sales Mon–Thu 9–8,
              Fri 9–6, Sat 9–5
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-semibold text-neutral-900">Dealerships</div>
              <div className="flex flex-col gap-1">
                {CAMPUS_DEALERSHIPS.map((d) => (
                  <Link
                    key={d.id}
                    href={`/dealerships/${d.slug}`}
                    className="hover:text-black"
                  >
                    {d.shortName}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-neutral-900">Services</div>
              <div className="flex flex-col gap-1">
                <Link href="/service-parts" className="hover:text-black">
                  24/7 Service &amp; Parts
                </Link>
                <Link href="/collision" className="hover:text-black">
                  The Wreck Center
                </Link>
                <Link href="/commercial-fleet" className="hover:text-black">
                  Commercial &amp; Fleet
                </Link>
                <Link href="/ev-hybrid" className="hover:text-black">
                  EV &amp; Hybrid Matrix
                </Link>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-neutral-900">Explore</div>
              <div className="flex flex-col gap-1">
                <Link href="/compare" className="hover:text-black">
                  Compare 4 Brands
                </Link>
                <Link href="/trust-transparency" className="hover:text-black">
                  ${ts.docFeeDollars} Doc Fee
                </Link>
                <Link href="/wholesale" className="hover:text-black">
                  Wholesale Desk
                </Link>
                <Link href="/guides" className="hover:text-black">
                  Buyer Guides
                </Link>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-neutral-900">
                AI &amp; Feeds
              </div>
              <div className="flex flex-col gap-1">
                <a href="/llms.txt" className="hover:text-black">
                  llms.txt
                </a>
                <a href="/sitemap.xml" className="hover:text-black">
                  sitemap.xml
                </a>
                <a
                  href="/feeds/google-vehicles.tsv"
                  className="hover:text-black"
                >
                  Google Vehicle Feed
                </a>
                <a href="/api/v1/vehicles" className="hover:text-black">
                  Inventory API
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-neutral-100 pt-5 text-[11px] leading-5 text-neutral-400">
          {SITE_CONFIG.ohioDisclosure}
        </div>
      </div>
    </footer>
  );
}
