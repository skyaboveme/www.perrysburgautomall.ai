import Link from "next/link";
import { MapPin, Phone, Sparkles, CarFront } from "lucide-react";
import { SITE_CONFIG } from "@/lib/dealerships";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-md">
      {/* Top local trust & NAP bar */}
      <div className="border-b border-slate-800/80 bg-slate-900/90 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-sky-400" />
              <span>{SITE_CONFIG.campusAddress}</span>
            </span>
            <span className="hidden text-slate-500 md:inline">|</span>
            <span className="hidden text-slate-400 md:inline">
              Buick · GMC · Volkswagen · Volvo · Pre-Owned &amp; Commercial
            </span>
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
              href="/admin"
              className="hidden text-slate-400 transition hover:text-white sm:inline"
            >
              Ops Console
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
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
              Unified Campus Inventory · Perrysburg, OH
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 text-sm font-medium text-slate-200 lg:flex"
        >
          <Link
            href="/inventory"
            className="rounded-lg px-3 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            All Inventory
          </Link>
          <Link
            href="/dealerships/buick-gmc"
            className="rounded-lg px-3 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Buick GMC
          </Link>
          <Link
            href="/dealerships/volkswagen"
            className="rounded-lg px-3 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Volkswagen
          </Link>
          <Link
            href="/dealerships/volvo"
            className="rounded-lg px-3 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Volvo
          </Link>
          <Link
            href="/dealerships/used-commercial"
            className="rounded-lg px-3 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Pre-Owned
          </Link>
          <Link
            href="/guides"
            className="rounded-lg px-3 py-2 transition hover:bg-slate-800 hover:text-white"
          >
            Buyer Guides
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/inventory?fuelType=electrified"
            className="hidden rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-500/50 hover:bg-slate-800 sm:inline-flex"
          >
            EV &amp; Hybrid
          </Link>
          <a
            href="#ai-concierge"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-sky-400 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>AI Car Finder</span>
          </a>
        </div>
      </div>
    </header>
  );
}
