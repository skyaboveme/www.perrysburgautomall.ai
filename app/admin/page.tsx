import type { Metadata } from "next";
import Link from "next/link";
import { AdminConsoleClient } from "@/components/AdminConsoleClient";
import {
  getAllVehicles,
  getCampusStats,
  getOutboundClickCount,
  listLeads,
  listSyncRuns,
} from "@/lib/db/repository";
import { getDealershipById } from "@/lib/dealerships";
import { getWorkerEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ops & AI Visibility Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [env, stats, vehicles, leads, syncRuns, outboundClicks] =
    await Promise.all([
      getWorkerEnv(),
      getCampusStats(),
      getAllVehicles(),
      listLeads(25),
      listSyncRuns(10),
      getOutboundClickCount(),
    ]);

  const sampleVin = vehicles[0]?.vin ?? "";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
            Internal Operations
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-950">
            PerrysburgAutoMall.AI Ops &amp; Visibility Console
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

      {/* KPI Strip */}
      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-semibold text-slate-500">
            Active Campus VINs
          </dt>
          <dd className="mt-1 text-3xl font-extrabold text-slate-950">
            {stats.totalActive}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-semibold text-slate-500">
            Captured ADF/XML Leads
          </dt>
          <dd className="mt-1 text-3xl font-extrabold text-sky-700">
            {leads.length}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-semibold text-slate-500">
            Outbound Dealer VDP Clicks
          </dt>
          <dd className="mt-1 text-3xl font-extrabold text-emerald-700">
            {outboundClicks}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-semibold text-slate-500">
            Completed Sync Runs
          </dt>
          <dd className="mt-1 text-3xl font-extrabold text-slate-950">
            {syncRuns.length}
          </dd>
        </div>
      </dl>

      {/* AI & SEO Feeds Checklist */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">
          Live SEO, Google Vehicle Listings &amp; AI Crawler Endpoints
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            ["/robots.txt", "AI & Search Crawler Policy (GPTBot, ClaudeBot, PerplexityBot)"],
            ["/sitemap.xml", "Dynamic XML Sitemap (VDPs, Dealerships, Hubs, Guides)"],
            ["/llms.txt", "Concise AI Discovery Directory"],
            ["/llms-full.txt", "Full VIN-Level Markdown Inventory Catalog"],
            ["/feeds/google-vehicles.tsv", "Google Merchant Center Vehicle Listings TSV Feed"],
            ["/api/v1/vehicles", "Public Filterable JSON Inventory API"],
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

      {/* Captured Leads + ADF/XML Payloads */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">
          Recent Hybrid Leads &amp; Routed ADF/XML Payloads ({leads.length})
        </h2>
        {leads.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No leads captured yet. Submit a test-drive or availability request on
            any{" "}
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
