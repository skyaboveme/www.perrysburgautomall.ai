import type { Metadata } from "next";
import Link from "next/link";
import { AdminConsoleClient } from "@/components/AdminConsoleClient";
import { formatDollars } from "@/lib/ai/enrichment";
import {
  getAllVehicles,
  getCampusStats,
  getOutboundClickCount,
  getWholesaleEligibleVehicles,
  listCollisionEstimates,
  listLeads,
  listServiceAppointments,
  listSyncRuns,
  listWholesaleOffers,
} from "@/lib/db/repository";
import { getDealershipById, SITE_CONFIG } from "@/lib/dealerships";
import { getWorkerEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner ROI, Ops & AI Visibility Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [
    env,
    stats,
    vehicles,
    agedUnits,
    leads,
    wholesaleOffers,
    serviceAppts,
    collisionEstimates,
    syncRuns,
    outboundClicks,
  ] = await Promise.all([
    getWorkerEnv(),
    getCampusStats(),
    getAllVehicles(),
    getWholesaleEligibleVehicles(),
    listLeads(25),
    listWholesaleOffers(20),
    listServiceAppointments(20),
    listCollisionEstimates(20),
    listSyncRuns(10),
    getOutboundClickCount(),
  ]);

  const sampleVin = vehicles[0]?.vin ?? "";
  const sec179Count = vehicles.filter((v) => v.section179Eligible).length;

  const ownerRoiPillars = [
    {
      name: "Used Inventory & Wholesale Liquidation",
      metric: `${agedUnits.length} Aged Units · ${wholesaleOffers.length} Bids`,
      wiifm:
        "Faster inventory turn & lower ad spend—captures AI buyers organically while converting wholesale bots into automated liquidation offers before gross erodes.",
      href: "/wholesale",
    },
    {
      name: "Service & Parts Automation",
      metric: `${serviceAppts.length} Automated Bookings`,
      wiifm:
        "Higher fixed-ops absorption—fills empty service bays and moves OEM parts 24/7 with zero BDC labor via /api/v1/service-slots.",
      href: "/service-parts",
    },
    {
      name: "B2B & B2C OEM Collision Center",
      metric: `${collisionEstimates.length} Priority Intakes`,
      wiifm:
        "Higher-margin insurance jobs—locks in Volvo & EV certified repairs with adjuster fast-track & 24/7 tow-in intake.",
      href: "/collision",
    },
    {
      name: "New Inventory & OEM Conquest Routing",
      metric: `${stats.newCount} New Units · ${outboundClicks} OEM Clicks`,
      wiifm:
        "Cross-brand conquest without compliance headaches—captures 4-brand shoppers on one hub and hands them off pre-qualified to OEM VDPs.",
      href: "/compare",
    },
    {
      name: "Commercial & Fleet Hub",
      metric: `${sec179Count} Section 179 Units`,
      wiifm:
        "High-volume repeat B2B contractor accounts—instant Section 179 tax write-off & upfit answers competitors hide behind slow forms.",
      href: "/commercial-fleet",
    },
    {
      name: "EV & Hybrid Ownership Matrix",
      metric: `${stats.evHybridCount} Electrified Models`,
      wiifm:
        "First-mover dominance in high-ticket EVs/PHEVs—becomes default AI recommendation while driving high-margin EV bay retention.",
      href: "/ev-hybrid",
    },
    {
      name: "AI Trust & Transparency Signals",
      metric: `$${SITE_CONFIG.trustSignals.docFeeDollars} Doc · ${SITE_CONFIG.trustSignals.ratingValue}★ · Grade ${SITE_CONFIG.trustSignals.transparencyGrade}`,
      wiifm:
        "Unfair local ranking advantage—weaponizes low $385 doc fee, 4.7-star rating, and Grade-A transparency so AI agents recommend you over Toledo rivals.",
      href: "/trust-transparency",
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
            Executive ROI &amp; Internal Operations
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-950">
            PerrysburgAutoMall.AI Ops &amp; Revenue Console
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span
            className={`rounded-full px-3 py-1 ${
              env.DB
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            D1 Database: {env.DB ? "Connected" : "Memory Fallback"}
          </span>
          <span
            className={`rounded-full px-3 py-1 ${
              env.GEMINI_API_KEY
                ? "bg-sky-100 text-sky-800"
                : "bg-slate-200 text-slate-700"
            }`}
          >
            Gemini API:{" "}
            {env.GEMINI_API_KEY
              ? "Active (gemini-4-hydrogen / 3.5-flash-lite)"
              : "Grounded Local Fallback (add GEMINI_API_KEY)"}
          </span>
        </div>
      </div>

      {/* Owner WIIFM / ROI 7-Pillar Live Scorecard */}
      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg">
        <h2 className="text-lg font-extrabold text-white">
          7-Pillar Dealership ROI &amp; AI Visibility Scorecard (Live D1 Telemetry)
        </h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ownerRoiPillars.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 transition hover:border-sky-500/60"
            >
              <div className="text-xs font-bold text-sky-400">{p.metric}</div>
              <div className="mt-1 text-sm font-bold text-white">{p.name}</div>
              <p className="mt-1.5 text-[11px] leading-4 text-slate-400">
                {p.wiifm}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Live AI & SEO Feeds Checklist */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">
          Live SEO, Google Vehicle Listings &amp; Agent-Ready API Endpoints
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            ["/robots.txt", "AI & Search Crawler Policy (GPTBot, ClaudeBot, PerplexityBot)"],
            ["/sitemap.xml", "Dynamic XML Sitemap (VDPs, Dealerships, All 7 Hubs, Guides)"],
            ["/llms.txt", "Concise AI Discovery Directory + Trust Signals"],
            ["/llms-full.txt", "Full VIN-Level Markdown Inventory Catalog"],
            ["/feeds/campus-inventory-feed.json", "Structured Campus Inventory Feed (JSON — 29 Real Snapshot Vehicles)"],
            ["/feeds/campus-inventory-feed.csv", "vAuto / HomeNet Compatible Feed Export (CSV + Real Photos)"],
            ["/feeds/google-vehicles.tsv", "Google Merchant Center Vehicle Listings TSV Feed"],
            ["/api/v1/vehicles", "Public Filterable JSON Inventory API"],
            ["/api/v1/wholesale", "Aged-Unit Wholesale Liquidation JSON Feed"],
            ["/api/v1/service-slots", "24/7 Service Bays & Menu JSON API"],
            ["/api/collision-estimates", "OEM Collision & B2B Adjuster Capability API"],
            ["/api/v1/trust-signals", "Verified $385 Doc Fee & 4.7★ Trust Signals API"],
          ].map(([href, desc]) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-sky-400 hover:bg-sky-50/40"
            >
              <div className="font-mono font-bold text-sky-700">{href}</div>
              <div className="mt-1 text-slate-600">{desc}</div>
            </a>
          ))}
        </div>
      </section>

      {/* Interactive Ingestion & Gemini Enrichment Actions */}
      <section className="mt-8">
        <AdminConsoleClient sampleVin={sampleVin} />
      </section>

      {/* 3 Operational Queues: Wholesale Offers, Service Bookings, Collision Intakes */}
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Wholesale Liquidation Offers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-950">
            Wholesale Liquidation Bids ({wholesaleOffers.length})
          </h2>
          {wholesaleOffers.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              No wholesale bids yet. Test via{" "}
              <Link href="/wholesale" className="text-sky-700 underline">
                /wholesale
              </Link>
              .
            </p>
          ) : (
            <div className="mt-3 space-y-2.5 text-xs">
              {wholesaleOffers.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex justify-between font-bold text-slate-950">
                    <span>{o.companyName}</span>
                    <span className="text-emerald-700">
                      {formatDollars(o.offerAmountCents)}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                    {o.vin} · {o.autoDecision}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 24/7 Service Appointments */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-950">
            24/7 Service &amp; Parts Bookings ({serviceAppts.length})
          </h2>
          {serviceAppts.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              No automated service bookings yet. Test via{" "}
              <Link href="/service-parts" className="text-sky-700 underline">
                /service-parts
              </Link>
              .
            </p>
          ) : (
            <div className="mt-3 space-y-2.5 text-xs">
              {serviceAppts.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex justify-between font-bold text-slate-950">
                    <span>{a.customerName}</span>
                    <span className="text-sky-700">{a.id}</span>
                  </div>
                  <div className="mt-0.5 text-slate-700">
                    {a.vehicleYear} {a.vehicleMake} {a.vehicleModel} ·{" "}
                    {a.serviceCategory}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Slot: {a.preferredSlot}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Collision Intakes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-950">
            OEM Collision &amp; Adjuster Intakes ({collisionEstimates.length})
          </h2>
          {collisionEstimates.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              No collision intakes yet. Test via{" "}
              <Link href="/collision" className="text-sky-700 underline">
                /collision
              </Link>
              .
            </p>
          ) : (
            <div className="mt-3 space-y-2.5 text-xs">
              {collisionEstimates.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex justify-between font-bold text-slate-950">
                    <span>{c.customerName}</span>
                    <span className="uppercase text-amber-700">
                      {c.priorityTier}
                    </span>
                  </div>
                  <div className="mt-0.5 text-slate-700">
                    {c.vehicleYear} {c.vehicleMake} {c.vehicleModel} ·{" "}
                    {c.damageArea}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {c.insuranceCarrier || "Direct"} · {c.intakeType}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Captured Leads + ADF/XML Payloads */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">
          Recent Sales &amp; Fleet ADF/XML Leads ({leads.length})
        </h2>
        {leads.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No leads captured yet. Submit a test-drive or fleet inquiry on any{" "}
            <Link href="/inventory" className="text-sky-700 underline">
              vehicle listing
            </Link>{" "}
            to inspect the generated ADF/XML payload here.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {leads.map((lead) => {
              const dlr = getDealershipById(lead.dealershipId);
              return (
                <div
                  key={lead.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-950">
                      {lead.firstName} {lead.lastName} ({lead.email}) ·{" "}
                      <span className="uppercase text-sky-700">
                        {lead.leadType}
                      </span>
                    </div>
                    <div className="font-mono text-slate-500">
                      {lead.id} · Routed → {dlr?.name ?? lead.dealershipId}
                    </div>
                  </div>
                  {lead.vin && (
                    <div className="mt-1 font-mono text-slate-600">
                      VIN: {lead.vin}
                    </div>
                  )}
                  <details className="mt-2">
                    <summary className="cursor-pointer font-semibold text-sky-700">
                      Inspect ADF/XML 1.0 Payload
                    </summary>
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] text-emerald-300">
                      {lead.adfXmlPayload}
                    </pre>
                  </details>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sync Run Audit Log */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">
          Inventory Sync Audit Log
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Run ID</th>
                <th className="py-2 pr-4">Adapter</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Added</th>
                <th className="py-2 pr-4">Updated</th>
                <th className="py-2 pr-4">Marked Sold</th>
                <th className="py-2 pr-4">AI Enriched</th>
                <th className="py-2">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {syncRuns.map((run) => (
                <tr key={run.id}>
                  <td className="py-2 pr-4 font-mono">{run.id}</td>
                  <td className="py-2 pr-4 font-semibold">{run.adapterName}</td>
                  <td className="py-2 pr-4">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                      {run.status}
                    </span>
                  </td>
                  <td className="py-2 pr-4">{run.addedCount}</td>
                  <td className="py-2 pr-4">{run.updatedCount}</td>
                  <td className="py-2 pr-4">{run.markedSoldCount}</td>
                  <td className="py-2 pr-4">{run.enrichedCount}</td>
                  <td className="py-2 text-slate-500">{run.startedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
