import Link from "next/link";
import { MapPin, Phone, Sparkles, Star } from "lucide-react";
import { SITE_CONFIG } from "@/lib/dealerships";

export function Header() {
  const ts = SITE_CONFIG.trustSignals;

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Tier 1: Solid Pure-Black Utility Bar (mirrors perrysburgautomall.com) */}
      <div className="bg-black text-xs text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/trust-transparency"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#F36F21]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FF9B5E] ring-1 ring-[#F36F21]/40 transition hover:bg-[#F36F21]/25"
            >
              <Star className="h-3 w-3 fill-[#F36F21] text-[#F36F21]" />
              <span>
                {ts.ratingValue}★ ({ts.reviewCount.toLocaleString()}+) · $
                {ts.docFeeDollars} Ohio Doc Fee · Grade-{ts.transparencyGrade}
              </span>
            </Link>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                SITE_CONFIG.campusAddress
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 text-neutral-300 transition hover:text-white lg:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#F36F21]" />
              <span>{SITE_CONFIG.campusAddress}</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] sm:text-xs">
            <a
              href={SITE_CONFIG.mainPhoneHref}
              className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#FF9B5E]"
            >
              <Phone className="h-3 w-3 text-[#F36F21]" />
              <span>Sales: {SITE_CONFIG.mainPhone}</span>
            </a>
            <Link
              href="/service-parts"
              className="hidden text-neutral-300 hover:text-white md:inline"
            >
              Service &amp; Parts: {SITE_CONFIG.mainPhone}
            </Link>
            <Link
              href="/wholesale"
              className="hidden text-neutral-300 underline-offset-4 hover:text-white hover:underline sm:inline"
            >
              Wholesale
            </Link>
            <Link
              href="/admin"
              className="hidden text-neutral-400 underline-offset-4 hover:text-white hover:underline sm:inline"
            >
              Ops Console
            </Link>
          </div>
        </div>
      </div>

      {/* Tier 2: Crisp White Main Navigation Bar with Official Logo */}
      <div className="border-b border-neutral-200 bg-white text-neutral-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Official Uploaded Perrysburg Auto Mall Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 focus:outline-none"
            aria-label="Perrysburg Auto Mall AI Home"
          >
            <img
              src="/images/perrysburg-auto-mall-logo.png"
              alt="Perrysburg Auto Mall — Buick, GMC, Volkswagen, Volvo"
              className="h-11 w-auto object-contain sm:h-12"
            />
            <span className="hidden rounded-sm bg-black px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#F36F21] sm:inline-block">
              .AI
            </span>
          </Link>

          {/* Horizontal Serif Navigation matching perrysburgautomall.com */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 font-pam-serif text-[13px] font-semibold text-neutral-900 lg:flex xl:gap-2 xl:text-sm"
          >
            <Link
              href="/inventory?condition=new"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              New Inventory
            </Link>
            <Link
              href="/inventory?condition=used"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              Used Inventory
            </Link>
            <Link
              href="/compare"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              Compare 4 Brands
            </Link>
            <Link
              href="/commercial-fleet"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              Work Trucks
            </Link>
            <Link
              href="/ev-hybrid"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              EV &amp; Hybrid
            </Link>
            <Link
              href="/service-parts"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              Service &amp; Parts
            </Link>
            <Link
              href="/collision"
              className="rounded px-2.5 py-2 text-center leading-tight transition hover:bg-neutral-100 hover:text-[#F36F21]"
            >
              Collision &amp; Body
            </Link>
          </nav>

          {/* Right Action CTA */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/#live-inventory"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#F36F21] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-[#D95B14]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Browse Live Stock</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
