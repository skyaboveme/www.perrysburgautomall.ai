"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/dealerships";

const APP_MENU_GROUPS = [
  {
    label: "Shop Inventory",
    links: [
      { href: "/", label: "Find Your Next Vehicle" },
      { href: "/inventory", label: "Full Filterable Inventory" },
      { href: "/compare", label: "Compare All 4 Campus Brands" },
      { href: "/ev-hybrid", label: "EV & Hybrid Ownership Matrix" },
      { href: "/commercial-fleet", label: "Commercial Trucks & Section 179" },
    ],
  },
  {
    label: "Campus Dealerships",
    links: [
      { href: "/dealerships/buick-gmc", label: "Cronin Buick GMC" },
      { href: "/dealerships/volkswagen", label: "Volkswagen of Perrysburg" },
      { href: "/dealerships/volvo", label: "Volvo Cars of Perrysburg" },
      { href: "/dealerships/used-commercial", label: "Pre-Owned & Commercial" },
    ],
  },
  {
    label: "Ownership & Services",
    links: [
      { href: "/service-parts", label: "24/7 Service Bays & OEM Parts" },
      { href: "/collision", label: "The Wreck Center (Collision)" },
      { href: "/trust-transparency", label: "$385 Doc Fee & Transparency" },
      { href: "/wholesale", label: "Dealer Wholesale Desk" },
      { href: "/guides", label: "Northwest Ohio Buyer Guides" },
      { href: "/admin", label: "Ops & AI Visibility Console" },
    ],
  },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Official Perrysburg Auto Mall Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 focus:outline-none"
            aria-label="Perrysburg Auto Mall Home"
          >
            <img
              src="/images/perrysburg-auto-mall-logo.png"
              alt="Perrysburg Auto Mall — Buick, GMC, Volkswagen, Volvo"
              className="h-10 w-auto object-contain sm:h-11"
            />
          </Link>

          {/* Calm Minimal Desktop Links (only 4 core destinations) */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-sm font-medium text-neutral-600 md:flex"
          >
            <Link href="/" className="transition hover:text-black">
              Vehicles
            </Link>
            <Link href="/ev-hybrid" className="transition hover:text-black">
              EV &amp; Hybrid
            </Link>
            <Link href="/service-parts" className="transition hover:text-black">
              Service
            </Link>
            <Link href="/collision" className="transition hover:text-black">
              Wreck Center
            </Link>
            <Link
              href="/commercial-fleet"
              className="transition hover:text-black"
            >
              Commercial
            </Link>
          </nav>

          {/* Right App Controls */}
          <div className="flex items-center gap-2.5">
            <a
              href={SITE_CONFIG.mainPhoneHref}
              className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-black lg:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[#F36F21]" />
              <span>{SITE_CONFIG.mainPhone}</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open campus menu"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 shadow-xs transition hover:border-neutral-300 hover:bg-neutral-50"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Clean Slide-Out App Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-full max-w-sm flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <img
                src="/images/perrysburg-auto-mall-logo.png"
                alt="Perrysburg Auto Mall"
                className="h-9 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              {APP_MENU_GROUPS.map((group) => (
                <div key={group.label}>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    {group.label}
                  </div>
                  <ul className="mt-2 space-y-1">
                    {group.links.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100 hover:text-black"
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-6">
              <div className="rounded-2xl bg-neutral-50 p-4 text-xs text-neutral-600">
                <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
                  <ShieldCheck className="h-4 w-4 text-[#F36F21]" />
                  <span>
                    ${SITE_CONFIG.trustSignals.docFeeDollars} Ohio Doc Fee ·{" "}
                    {SITE_CONFIG.trustSignals.ratingValue}★ Rated
                  </span>
                </div>
                <p className="mt-1.5 leading-5">{SITE_CONFIG.campusAddress}</p>
                <a
                  href={SITE_CONFIG.mainPhoneHref}
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-black hover:text-[#F36F21]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#F36F21]" />
                  Call {SITE_CONFIG.mainPhone}
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
