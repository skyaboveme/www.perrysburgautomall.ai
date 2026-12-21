# PerrysburgAutoMall.AI

Unified multi-dealership vehicle inventory, Technical SEO, Google Vehicle Listings, and AI Visibility (GEO/AEO) platform for **Perrysburg Auto Mall** (`26875 North Dixie Highway, Perrysburg, OH 43551`), built with **Next.js App Router (`vinext`) on Cloudflare Workers**, **Cloudflare D1**, **Cloudflare R2**, and the **Gemini API (`@google/genai`)**.

## Campus Dealerships Unified

- **Cronin Buick GMC of Perrysburg** (Buick, GMC, Commercial Work Trucks)
- **Volkswagen of Perrysburg** (VW SUVs, Sedans, Golf GTI, ID.4 Electric)
- **Volvo Cars of Perrysburg** (XC90, XC60, XC40, T8 Plug-In Hybrids, EX40/EX30 EVs)
- **Perrysburg Auto Mall Pre-Owned & Commercial** (Multi-make inspected used vehicles & fleet vans)

## Key Capabilities

- **100% Server-Side Rendered (SSR) Edge Pages:** Full HTML + specs + pricing + FAQs delivered on first byte for both human shoppers and non-JS AI crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `OAI-SearchBot`, `Googlebot`).
- **Complete Schema.org JSON-LD Graph:** `AutoDealer` parent/sub-organization hierarchy, `Car`/`Vehicle` + `Offer` on every VDP, `ItemList`, `FAQPage`, `Article`, and `BreadcrumbList`.
- **AI Discovery & Google Vehicle Listings Surfaces:**
  - `/robots.txt` (explicitly welcomes AI search/citation crawlers)
  - `/sitemap.xml` (dynamic sitemap with active VDPs, dealerships, collections, and guides)
  - `/llms.txt` & `/llms-full.txt` (concise and full VIN-level Markdown inventory catalogs)
  - `/vehicles/[slug]/md` (individual vehicle Markdown spec sheets)
  - `/feeds/google-vehicles.tsv` (Google Merchant Center Vehicle Listings TSV feed)
  - `/api/v1/vehicles` (public filterable JSON inventory API)
- **Grounded Gemini AI Engine (`@google/genai` Interactions API):**
  - `gemini-3.5-flash-lite` batch VDP enrichment with deterministic VIN fact-check gate
  - `gemini-4-hydrogen` on-site AI Shopping Assistant grounded strictly in live D1 stock
  - Graceful grounded local fallback when `GEMINI_API_KEY` is not yet configured
- **Hybrid Conversion & Lead Routing:**
  - On-site lead capture generating standards-compliant **ADF/XML 1.0** payloads routed per dealership CRM
  - Outbound `/go/[vin]` dealer VDP handoff links with click attribution & UTMs
- **Pluggable Inventory Ingestion (`lib/inventory/adapter.ts`):**
  - Ships with `SeedInventoryAdapter` (48 realistic campus vehicles) + production-ready `CsvSyndicationAdapter` (vAuto / HomeNet / Dealer.com CSV mapping).

## Local Development

```bash
npm install
npm run dev
```

Visit:
- Storefront: `http://localhost:5173`
- Unified Inventory SRP: `http://localhost:5173/inventory`
- Ops & Visibility Console: `http://localhost:5173/admin`

## Environment Variables / Secrets

Create a `.dev.vars` file for local Workers development (optional — app runs cleanly with grounded fallbacks without keys):

```bash
GEMINI_API_KEY=your_gemini_api_key
```

## Production Build & Cloudflare Deployment

```bash
npx cf workers types
npm run build
npm run deploy
```

To apply the D1 SQL schema to a provisioned production D1 database:

```bash
npx cf d1 migrations apply perrysburgautomall-db
```
