import { getAllVehicles } from "@/lib/db/repository";
import { CAMPUS_DEALERSHIPS, SITE_CONFIG } from "@/lib/dealerships";
import { getFacetPages, getGuidePages } from "@/lib/seo/landing-pages";

export const dynamic = "force-dynamic";

function xmlEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET() {
  const vehicles = await getAllVehicles();
  const base = SITE_CONFIG.domain;
  const now = new Date().toISOString();

  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: `${base}/`, lastmod: now, changefreq: "daily", priority: "1.0" },
    { loc: `${base}/inventory`, lastmod: now, changefreq: "hourly", priority: "0.95" },
    { loc: `${base}/compare`, lastmod: now, changefreq: "daily", priority: "0.9" },
    { loc: `${base}/ev-hybrid`, lastmod: now, changefreq: "daily", priority: "0.9" },
    { loc: `${base}/commercial-fleet`, lastmod: now, changefreq: "daily", priority: "0.9" },
    { loc: `${base}/service-parts`, lastmod: now, changefreq: "daily", priority: "0.9" },
    { loc: `${base}/collision`, lastmod: now, changefreq: "weekly", priority: "0.9" },
    { loc: `${base}/trust-transparency`, lastmod: now, changefreq: "weekly", priority: "0.9" },
    { loc: `${base}/wholesale`, lastmod: now, changefreq: "daily", priority: "0.8" },
    { loc: `${base}/guides`, lastmod: now, changefreq: "weekly", priority: "0.8" },
  ];

  for (const d of CAMPUS_DEALERSHIPS) {
    urls.push({
      loc: `${base}/dealerships/${d.slug}`,
      lastmod: now,
      changefreq: "daily",
      priority: "0.9",
    });
  }

  for (const f of getFacetPages()) {
    urls.push({
      loc: `${base}/inventory/${f.slug}`,
      lastmod: f.updatedAt,
      changefreq: "daily",
      priority: "0.85",
    });
  }

  for (const g of getGuidePages()) {
    urls.push({
      loc: `${base}/guides/${g.slug}`,
      lastmod: g.updatedAt,
      changefreq: "weekly",
      priority: "0.8",
    });
  }

  for (const v of vehicles) {
    urls.push({
      loc: `${base}/vehicles/${v.slug}`,
      lastmod: v.lastSyncedAt || now,
      changefreq: "daily",
      priority: "0.9",
    });
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>
    <lastmod>${xmlEscape(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    },
  });
}
