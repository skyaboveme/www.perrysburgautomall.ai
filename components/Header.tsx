import Link from "next/link";
import { MapPin, Phone, Sparkles, CarFront, Star } from "lucide-react";
import { SITE_CONFIG } from "@/lib/dealerships";

export function Header() {
  const ts = SITE_CONFIG.trustSignals;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-md">
      {/* Top local trust, $385 doc fee & NAP bar */}
      <div className="border-b border-slate-800/80 bg-slate-900/90 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-sky-400" />
              <span>{SITE_CONFIG.campusAddress}</span>
            </span>
            <span className="hidden text-slate-600 md:inline">|</span>
            <Link
              href="/trust-transparency"
              className="hidden items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 md:inline-flex"
            >
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span>
                {ts.ratingValue}★ ({ts.reviewCount.toLocaleString()}+) · $
                {ts.docFeeDollars} Doc Fee · Grade-{ts.transparencyGrade}{" "}
                Transparency
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={SITE_CONFIG.mainPhoneHref}
              className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200"
            >
              <Phone className="h-3.5 w-3.5" />
              {SITE_CONFIG.mainPhone}
            </a>
            <Link
              href="/wholesale"
              className="hidden text-slate-400 transition hover:text-amber-300 sm:inline"
            >
              Wholesale Desk
            </Link>
            <Link
              href="/admin"
              className="hidden text-slate-400 transition hover:text-white sm:inline"
            >
              Ops Console
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 shadow-lg shadow-sky-500/20">
            <CarFront className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
              <span>PerrysburgAutoMall</span>
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-xs font-extrabold text-sky-300 ring-1 ring-sky-400/30">
                .AI
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400">
              Buick · GMC · VW · Volvo · Service &amp; Collision
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-0.5 text-xs font-semibold text-slate-200 lg:flex xl:text-sm"
        >
          <Link
            href="/inventory"
            className="rounded-lg px-2.5 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Inventory
          </Link>
          <Link
            href="/compare"
            className="rounded-lg px-2.5 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Compare 4 Brands
          </Link>
          <Link
            href="/ev-hybrid"
            className="rounded-lg px-2.5 py-2 text-emerald-300 transition hover:bg-slate-800 hover:text-emerald-200"
          >
            EV &amp; Hybrid
          </Link>
          <Link
            href="/commercial-fleet"
            className="rounded-lg px-2.5 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Commercial Fleet
          </Link>
          <Link
            href="/service-parts"
            className="rounded-lg px-2.5 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Service &amp; Parts
          </Link>
          <Link
            href="/collision"
            className="rounded-lg px-2.5 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Collision
          </Link>
          <Link
            href="/trust-transparency"
            className="rounded-lg px-2.5 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            ${ts.docFeeDollars} Doc Fee
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="/#ai-concierge"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-sky-400 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>AI Car Finder</span>
          </a>
        </div>
      </div>
    </header>
  );
}
