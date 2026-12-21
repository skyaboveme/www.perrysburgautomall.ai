import {
  buildGroundedDeterministicAiContent,
  enrichVehicleWithGemini,
} from "../ai/enrichment";
import {
  CAMPUS_DEALERSHIPS,
  DEALERSHIP_BY_ID,
  getDealershipById,
} from "../dealerships";
import { getWorkerEnv } from "../env";
import { SeedInventoryAdapter } from "../inventory/adapter";
import type {
  Dealership,
  FacetCounts,
  InventorySourceAdapter,
  LeadRecord,
  OutboundClickRecord,
  SearchFilters,
  SearchResult,
  SyncRunRecord,
  VehicleAiContent,
  VehicleCondition,
  VehicleMedia,
  VehicleRecord,
  VehicleWithDetails,
} from "../types";

// =============================================================================
// Schema DDL statements executed via D1 batch on first boot (local & edge)
// =============================================================================
const BOOTSTRAP_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS dealerships (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    division_type TEXT NOT NULL,
    brands_json TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    street_address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    phone TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    website_url TEXT NOT NULL,
    crm_adf_email TEXT NOT NULL,
    gbp_url TEXT,
    hours_json TEXT NOT NULL,
    accent_color TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS vehicles (
    vin TEXT PRIMARY KEY,
    stock_number TEXT NOT NULL UNIQUE,
    dealership_id TEXT NOT NULL REFERENCES dealerships(id),
    status TEXT NOT NULL DEFAULT 'active',
    condition TEXT NOT NULL,
    year INTEGER NOT NULL,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    trim TEXT NOT NULL,
    body_style TEXT NOT NULL,
    drivetrain TEXT NOT NULL,
    fuel_type TEXT NOT NULL,
    transmission TEXT NOT NULL,
    engine TEXT NOT NULL,
    mpg_city INTEGER,
    mpg_hwy INTEGER,
    ev_range_miles INTEGER,
    mileage INTEGER NOT NULL DEFAULT 0,
    exterior_color TEXT NOT NULL,
    exterior_hex TEXT NOT NULL,
    interior_color TEXT NOT NULL,
    seating_capacity INTEGER NOT NULL DEFAULT 5,
    towing_capacity_lbs INTEGER,
    msrp_cents INTEGER NOT NULL,
    sale_price_cents INTEGER NOT NULL,
    previous_price_cents INTEGER,
    features_json TEXT NOT NULL,
    highlights_json TEXT NOT NULL,
    dealer_vdp_url TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    source_adapter TEXT NOT NULL DEFAULT 'seed',
    first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_synced_at TEXT NOT NULL DEFAULT (datetime('now')),
    sold_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status)`,
  `CREATE INDEX IF NOT EXISTS idx_vehicles_dealership ON vehicles(dealership_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_vehicles_make_model ON vehicles(make, model, status)`,
  `CREATE TABLE IF NOT EXISTS vehicle_media (
    id TEXT PRIMARY KEY,
    vin TEXT NOT NULL REFERENCES vehicles(vin) ON DELETE CASCADE,
    r2_key TEXT,
    source_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    ai_alt_text TEXT NOT NULL,
    angle_tag TEXT NOT NULL DEFAULT 'exterior-front'
  )`,
  `CREATE TABLE IF NOT EXISTS vehicle_ai_content (
    vin TEXT PRIMARY KEY REFERENCES vehicles(vin) ON DELETE CASCADE,
    content_hash TEXT NOT NULL,
    headline TEXT NOT NULL,
    editorial_summary TEXT NOT NULL,
    local_fit_bullets_json TEXT NOT NULL,
    faqs_json TEXT NOT NULL,
    semantic_tags_json TEXT NOT NULL,
    comparison_notes TEXT NOT NULL,
    fact_check_passed INTEGER NOT NULL DEFAULT 1,
    model_version TEXT NOT NULL,
    generated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    vin TEXT REFERENCES vehicles(vin),
    dealership_id TEXT NOT NULL REFERENCES dealerships(id),
    lead_type TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    preferred_date TEXT,
    comments TEXT,
    chat_summary TEXT,
    adf_xml_payload TEXT NOT NULL,
    delivery_status TEXT NOT NULL DEFAULT 'logged_local',
    utm_json TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS outbound_clicks (
    id TEXT PRIMARY KEY,
    vin TEXT NOT NULL REFERENCES vehicles(vin),
    dealership_id TEXT NOT NULL REFERENCES dealerships(id),
    target_url TEXT NOT NULL,
    referrer TEXT,
    utm_source TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS sync_runs (
    id TEXT PRIMARY KEY,
    adapter_name TEXT NOT NULL,
    status TEXT NOT NULL,
    added_count INTEGER NOT NULL DEFAULT 0,
    updated_count INTEGER NOT NULL DEFAULT 0,
    marked_sold_count INTEGER NOT NULL DEFAULT 0,
    enriched_count INTEGER NOT NULL DEFAULT 0,
    errors_json TEXT NOT NULL DEFAULT '[]',
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
  )`,
];

// =============================================================================
// In-memory fallback store (used only if running outside Cloudflare D1 runtime)
// =============================================================================
interface MemoryStore {
  initialized: boolean;
  vehicles: Map<string, VehicleRecord>;
  media: Map<string, VehicleMedia[]>;
  aiContent: Map<string, VehicleAiContent>;
  leads: LeadRecord[];
  outboundClicks: OutboundClickRecord[];
  syncRuns: SyncRunRecord[];
}

const memoryStore: MemoryStore = {
  initialized: false,
  vehicles: new Map(),
  media: new Map(),
  aiContent: new Map(),
  leads: [],
  outboundClicks: [],
  syncRuns: [],
};

let d1Bootstrapped = false;

function buildDefaultMedia(v: VehicleRecord): VehicleMedia[] {
  const angles = [
    { tag: "exterior-front", label: "Front 3/4 Studio View" },
    { tag: "exterior-side", label: "Side Profile View" },
    { tag: "interior-cabin", label: `${v.interiorColor} Interior Highlights` },
  ];
  return angles.map((a, idx) => ({
    id: `${v.vin}_${idx}`,
    vin: v.vin,
    sourceUrl: `/api/media/${v.vin}?angle=${a.tag}`,
    sortOrder: idx,
    aiAltText: `${v.year} ${v.make} ${v.model} ${v.trim} in ${v.exteriorColor} — ${a.label} at Perrysburg Auto Mall, Perrysburg, OH`,
    angleTag: a.tag,
  }));
}

async function ensureInitialized(db?: D1Database): Promise<void> {
  if (db) {
    if (!d1Bootstrapped) {
      await db.batch(BOOTSTRAP_STATEMENTS.map((sql) => db.prepare(sql)));
      const existing = await db
        .prepare("SELECT COUNT(*) as cnt FROM vehicles")
        .first<{ cnt: number }>();
      d1Bootstrapped = true;
      if (!existing || Number(existing.cnt) === 0) {
        await seedDealershipsD1(db);
        await runInventorySync(new SeedInventoryAdapter(), { db });
      }
    }
    return;
  }

  if (!memoryStore.initialized) {
    memoryStore.initialized = true;
    await runInventorySync(new SeedInventoryAdapter());
  }
}

async function seedDealershipsD1(db: D1Database): Promise<void> {
  const stmts = CAMPUS_DEALERSHIPS.map((d) =>
    db
      .prepare(
        `INSERT INTO dealerships (
          id, slug, name, short_name, division_type, brands_json, tagline, description,
          street_address, city, state, postal_code, phone, latitude, longitude,
          website_url, crm_adf_email, gbp_url, hours_json, accent_color
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          tagline = excluded.tagline,
          description = excluded.description,
          phone = excluded.phone,
          website_url = excluded.website_url,
          crm_adf_email = excluded.crm_adf_email,
          hours_json = excluded.hours_json,
          updated_at = datetime('now')`
      )
      .bind(
        d.id,
        d.slug,
        d.name,
        d.shortName,
        d.divisionType,
        JSON.stringify(d.brands),
        d.tagline,
        d.description,
        d.streetAddress,
        d.city,
        d.state,
        d.postalCode,
        d.phone,
        d.latitude,
        d.longitude,
        d.websiteUrl,
        d.crmAdfEmail,
        d.gbpUrl ?? null,
        JSON.stringify(d.hours),
        d.accentColor
      )
  );
  await db.batch(stmts);
}

// =============================================================================
// Pluggable Sync Engine (VIN Diff + AI Grounded Enrichment + Lifecycle)
// =============================================================================
export async function runInventorySync(
  adapter: InventorySourceAdapter,
  options?: { db?: D1Database; useGemini?: boolean; geminiLimit?: number }
): Promise<SyncRunRecord> {
  const env = await getWorkerEnv();
  const db = options?.db ?? env.DB;
  const startedAt = new Date().toISOString();
  const runId = `sync_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  let addedCount = 0;
  let updatedCount = 0;
  let markedSoldCount = 0;
  let enrichedCount = 0;
  const errors: string[] = [];

  try {
    if (db) {
      await db.batch(BOOTSTRAP_STATEMENTS.map((sql) => db.prepare(sql)));
      await seedDealershipsD1(db);
    }

    const rawRecords = await adapter.fetchRawRecords();
    const incomingVins = new Set<string>();
    let geminiRemaining = options?.useGemini ? options.geminiLimit ?? 5 : 0;

    for (const raw of rawRecords) {
      try {
        const vehicle = adapter.normalize(raw);
        incomingVins.add(vehicle.vin);
        const dealership = getDealershipById(vehicle.dealershipId)!;
        const media = buildDefaultMedia(vehicle);

        let aiContent: VehicleAiContent;
        if (geminiRemaining > 0 && env.GEMINI_API_KEY) {
          const res = await enrichVehicleWithGemini(
            vehicle,
            dealership,
            env.GEMINI_API_KEY
          );
          aiContent = res.content;
          if (res.usedGemini) {
            geminiRemaining--;
            enrichedCount++;
          }
        } else {
          aiContent = buildGroundedDeterministicAiContent(vehicle, dealership);
          enrichedCount++;
        }

        if (db) {
          const prev = await db
            .prepare("SELECT vin, sale_price_cents FROM vehicles WHERE vin = ?")
            .bind(vehicle.vin)
            .first<{ vin: string; sale_price_cents: number }>();

          if (prev) {
            updatedCount++;
            if (prev.sale_price_cents !== vehicle.salePriceCents && !vehicle.previousPriceCents) {
              vehicle.previousPriceCents = prev.sale_price_cents;
            }
          } else {
            addedCount++;
          }

          await db
            .prepare(
              `INSERT INTO vehicles (
                vin, stock_number, dealership_id, status, condition, year, make, model, trim,
                body_style, drivetrain, fuel_type, transmission, engine, mpg_city, mpg_hwy,
                ev_range_miles, mileage, exterior_color, exterior_hex, interior_color,
                seating_capacity, towing_capacity_lbs, msrp_cents, sale_price_cents,
                previous_price_cents, features_json, highlights_json, dealer_vdp_url, slug,
                source_adapter, first_seen_at, last_synced_at, sold_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(vin) DO UPDATE SET
                stock_number = excluded.stock_number,
                dealership_id = excluded.dealership_id,
                status = excluded.status,
                condition = excluded.condition,
                year = excluded.year,
                make = excluded.make,
                model = excluded.model,
                trim = excluded.trim,
                mileage = excluded.mileage,
                msrp_cents = excluded.msrp_cents,
                sale_price_cents = excluded.sale_price_cents,
                previous_price_cents = COALESCE(excluded.previous_price_cents, vehicles.previous_price_cents),
                features_json = excluded.features_json,
                highlights_json = excluded.highlights_json,
                dealer_vdp_url = excluded.dealer_vdp_url,
                source_adapter = excluded.source_adapter,
                last_synced_at = excluded.last_synced_at,
                sold_at = NULL`
            )
            .bind(
              vehicle.vin,
              vehicle.stockNumber,
              vehicle.dealershipId,
              vehicle.status,
              vehicle.condition,
              vehicle.year,
              vehicle.make,
              vehicle.model,
              vehicle.trim,
              vehicle.bodyStyle,
              vehicle.drivetrain,
              vehicle.fuelType,
              vehicle.transmission,
              vehicle.engine,
              vehicle.mpgCity ?? null,
              vehicle.mpgHwy ?? null,
              vehicle.evRangeMiles ?? null,
              vehicle.mileage,
              vehicle.exteriorColor,
              vehicle.exteriorHex,
              vehicle.interiorColor,
              vehicle.seatingCapacity,
              vehicle.towingCapacityLbs ?? null,
              vehicle.msrpCents,
              vehicle.salePriceCents,
              vehicle.previousPriceCents ?? null,
              JSON.stringify(vehicle.features),
              JSON.stringify(vehicle.highlights),
              vehicle.dealerVdpUrl,
              vehicle.slug,
              vehicle.sourceAdapter,
              vehicle.firstSeenAt,
              vehicle.lastSyncedAt,
              null
            )
            .run();

          for (const m of media) {
            await db
              .prepare(
                `INSERT INTO vehicle_media (id, vin, r2_key, source_url, sort_order, ai_alt_text, angle_tag)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON CONFLICT(id) DO UPDATE SET
                   source_url = excluded.source_url,
                   ai_alt_text = excluded.ai_alt_text`
              )
              .bind(m.id, m.vin, m.r2Key ?? null, m.sourceUrl, m.sortOrder, m.aiAltText, m.angleTag)
              .run();
          }

          await upsertVehicleAiContentD1(db, aiContent);
        } else {
          if (memoryStore.vehicles.has(vehicle.vin)) {
            updatedCount++;
          } else {
            addedCount++;
          }
          memoryStore.vehicles.set(vehicle.vin, vehicle);
          memoryStore.media.set(vehicle.vin, media);
          memoryStore.aiContent.set(vehicle.vin, aiContent);
        }
      } catch (err) {
        errors.push(
          `VIN ${raw.vin}: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }

    // Mark vehicles missing from the same adapter as sold
    if (adapter.name !== "csv-syndication") {
      if (db) {
        const existingActive = await db
          .prepare("SELECT vin FROM vehicles WHERE source_adapter = ? AND status = 'active'")
          .bind(adapter.name)
          .all<{ vin: string }>();
        for (const row of existingActive.results ?? []) {
          if (!incomingVins.has(row.vin)) {
            await db
              .prepare("UPDATE vehicles SET status = 'sold', sold_at = datetime('now') WHERE vin = ?")
              .bind(row.vin)
              .run();
            markedSoldCount++;
          }
        }
      }
    }

    const completedAt = new Date().toISOString();
    const record: SyncRunRecord = {
      id: runId,
      adapterName: adapter.name,
      status: "completed",
      addedCount,
      updatedCount,
      markedSoldCount,
      enrichedCount,
      errors,
      startedAt,
      completedAt,
    };

    if (db) {
      await db
        .prepare(
          `INSERT INTO sync_runs (id, adapter_name, status, added_count, updated_count, marked_sold_count, enriched_count, errors_json, started_at, completed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          record.id,
          record.adapterName,
          record.status,
          record.addedCount,
          record.updatedCount,
          record.markedSoldCount,
          record.enrichedCount,
          JSON.stringify(record.errors),
          record.startedAt,
          record.completedAt ?? null
        )
        .run();
    } else {
      memoryStore.syncRuns.unshift(record);
    }

    return record;
  } catch (err) {
    const failed: SyncRunRecord = {
      id: runId,
      adapterName: adapter.name,
      status: "failed",
      addedCount,
      updatedCount,
      markedSoldCount,
      enrichedCount,
      errors: [...errors, err instanceof Error ? err.message : String(err)],
      startedAt,
      completedAt: new Date().toISOString(),
    };
    return failed;
  }
}

async function upsertVehicleAiContentD1(
  db: D1Database,
  ai: VehicleAiContent
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO vehicle_ai_content (
        vin, content_hash, headline, editorial_summary, local_fit_bullets_json,
        faqs_json, semantic_tags_json, comparison_notes, fact_check_passed, model_version, generated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(vin) DO UPDATE SET
        content_hash = excluded.content_hash,
        headline = excluded.headline,
        editorial_summary = excluded.editorial_summary,
        local_fit_bullets_json = excluded.local_fit_bullets_json,
        faqs_json = excluded.faqs_json,
        semantic_tags_json = excluded.semantic_tags_json,
        comparison_notes = excluded.comparison_notes,
        fact_check_passed = excluded.fact_check_passed,
        model_version = excluded.model_version,
        generated_at = excluded.generated_at`
    )
    .bind(
      ai.vin,
      ai.contentHash,
      ai.headline,
      ai.editorialSummary,
      JSON.stringify(ai.localFitBullets),
      JSON.stringify(ai.faqs),
      JSON.stringify(ai.semanticTags),
      ai.comparisonNotes,
      ai.factCheckPassed ? 1 : 0,
      ai.modelVersion,
      ai.generatedAt
    )
    .run();
}

// =============================================================================
// Read / Query Layer
// =============================================================================
interface D1JoinedVehicleRow {
  vin: string;
  stock_number: string;
  dealership_id: string;
  status: string;
  condition: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  body_style: string;
  drivetrain: string;
  fuel_type: string;
  transmission: string;
  engine: string;
  mpg_city: number | null;
  mpg_hwy: number | null;
  ev_range_miles: number | null;
  mileage: number;
  exterior_color: string;
  exterior_hex: string;
  interior_color: string;
  seating_capacity: number;
  towing_capacity_lbs: number | null;
  msrp_cents: number;
  sale_price_cents: number;
  previous_price_cents: number | null;
  features_json: string;
  highlights_json: string;
  dealer_vdp_url: string;
  slug: string;
  source_adapter: string;
  first_seen_at: string;
  last_synced_at: string;
  sold_at: string | null;
  ai_content_hash: string | null;
  ai_headline: string | null;
  ai_editorial_summary: string | null;
  ai_local_fit_bullets_json: string | null;
  ai_faqs_json: string | null;
  ai_semantic_tags_json: string | null;
  ai_comparison_notes: string | null;
  ai_fact_check_passed: number | null;
  ai_model_version: string | null;
  ai_generated_at: string | null;
}

function hydrateJoinedRow(row: D1JoinedVehicleRow): VehicleWithDetails {
  const vehicle: VehicleRecord = {
    vin: row.vin,
    stockNumber: row.stock_number,
    dealershipId: row.dealership_id,
    status: row.status as VehicleRecord["status"],
    condition: row.condition as VehicleCondition,
    year: Number(row.year),
    make: row.make,
    model: row.model,
    trim: row.trim,
    bodyStyle: row.body_style as VehicleRecord["bodyStyle"],
    drivetrain: row.drivetrain as VehicleRecord["drivetrain"],
    fuelType: row.fuel_type as VehicleRecord["fuelType"],
    transmission: row.transmission,
    engine: row.engine,
    mpgCity: row.mpg_city ?? undefined,
    mpgHwy: row.mpg_hwy ?? undefined,
    evRangeMiles: row.ev_range_miles ?? undefined,
    mileage: Number(row.mileage),
    exteriorColor: row.exterior_color,
    exteriorHex: row.exterior_hex,
    interiorColor: row.interior_color,
    seatingCapacity: Number(row.seating_capacity),
    towingCapacityLbs: row.towing_capacity_lbs ?? undefined,
    msrpCents: Number(row.msrp_cents),
    salePriceCents: Number(row.sale_price_cents),
    previousPriceCents: row.previous_price_cents ?? undefined,
    features: JSON.parse(row.features_json || "[]"),
    highlights: JSON.parse(row.highlights_json || "[]"),
    dealerVdpUrl: row.dealer_vdp_url,
    slug: row.slug,
    sourceAdapter: row.source_adapter,
    firstSeenAt: row.first_seen_at,
    lastSyncedAt: row.last_synced_at,
    soldAt: row.sold_at ?? undefined,
  };

  const dealership =
    DEALERSHIP_BY_ID.get(vehicle.dealershipId) ?? CAMPUS_DEALERSHIPS[0];

  const aiContent: VehicleAiContent = row.ai_headline
    ? {
        vin: vehicle.vin,
        contentHash: row.ai_content_hash || "v1",
        headline: row.ai_headline,
        editorialSummary: row.ai_editorial_summary || "",
        localFitBullets: JSON.parse(row.ai_local_fit_bullets_json || "[]"),
        faqs: JSON.parse(row.ai_faqs_json || "[]"),
        semanticTags: JSON.parse(row.ai_semantic_tags_json || "[]"),
        comparisonNotes: row.ai_comparison_notes || "",
        factCheckPassed: row.ai_fact_check_passed !== 0,
        modelVersion: row.ai_model_version || "grounded-deterministic-v1",
        generatedAt: row.ai_generated_at || vehicle.lastSyncedAt,
      }
    : buildGroundedDeterministicAiContent(vehicle, dealership);

  return {
    ...vehicle,
    dealership,
    media: buildDefaultMedia(vehicle),
    aiContent,
  };
}

export async function getAllVehicles(options?: {
  includeSold?: boolean;
}): Promise<VehicleWithDetails[]> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  if (env.DB) {
    const whereClause = options?.includeSold ? "" : "WHERE v.status = 'active'";
    const res = await env.DB.prepare(
      `SELECT
        v.*,
        a.content_hash AS ai_content_hash,
        a.headline AS ai_headline,
        a.editorial_summary AS ai_editorial_summary,
        a.local_fit_bullets_json AS ai_local_fit_bullets_json,
        a.faqs_json AS ai_faqs_json,
        a.semantic_tags_json AS ai_semantic_tags_json,
        a.comparison_notes AS ai_comparison_notes,
        a.fact_check_passed AS ai_fact_check_passed,
        a.model_version AS ai_model_version,
        a.generated_at AS ai_generated_at
       FROM vehicles v
       LEFT JOIN vehicle_ai_content a ON a.vin = v.vin
       ${whereClause}
       ORDER BY v.year DESC, v.sale_price_cents ASC`
    ).all<D1JoinedVehicleRow>();

    return (res.results ?? []).map(hydrateJoinedRow);
  }

  const all: VehicleWithDetails[] = [];
  for (const v of memoryStore.vehicles.values()) {
    if (!options?.includeSold && v.status !== "active") continue;
    const dealership = DEALERSHIP_BY_ID.get(v.dealershipId) ?? CAMPUS_DEALERSHIPS[0];
    all.push({
      ...v,
      dealership,
      media: memoryStore.media.get(v.vin) ?? buildDefaultMedia(v),
      aiContent:
        memoryStore.aiContent.get(v.vin) ??
        buildGroundedDeterministicAiContent(v, dealership),
    });
  }
  return all;
}

export async function getVehicleBySlugOrVin(
  slugOrVin: string
): Promise<VehicleWithDetails | null> {
  const all = await getAllVehicles({ includeSold: true });
  const key = slugOrVin.trim().toLowerCase();
  return (
    all.find(
      (v) =>
        v.slug.toLowerCase() === key ||
        v.vin.toLowerCase() === key ||
        v.stockNumber.toLowerCase() === key
    ) ?? null
  );
}

export async function getSimilarVehicles(
  vehicle: VehicleWithDetails,
  limit = 4
): Promise<VehicleWithDetails[]> {
  const all = await getAllVehicles();
  const targetPrice = vehicle.salePriceCents;

  return all
    .filter((v) => v.vin !== vehicle.vin && v.status === "active")
    .map((v) => {
      let score = 0;
      if (v.bodyStyle === vehicle.bodyStyle) score += 35;
      if (v.drivetrain === vehicle.drivetrain) score += 20;
      if (v.make === vehicle.make) score += 15;
      if (v.condition === vehicle.condition) score += 12;
      if (v.seatingCapacity === vehicle.seatingCapacity) score += 10;
      const priceDiff = Math.abs(v.salePriceCents - targetPrice) / 100;
      score += Math.max(0, 25 - priceDiff / 1000);
      return { v, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.v);
}

/**
 * Hybrid natural-language + structured filter search across all 4 Perrysburg Auto Mall
 * dealerships. Parses buyer intent tokens ("under 35k", "3 row", "awd", "winter", "ev",
 * "diesel", "towing", "toledo") alongside exact SQL-style filters.
 */
export async function searchInventory(
  filters: SearchFilters
): Promise<SearchResult> {
  const all = await getAllVehicles({ includeSold: filters.includeSold });
  const parsed = parseNaturalLanguageIntent(filters);

  const filtered = all.filter((v) => {
    const priceDollars = v.salePriceCents / 100;

    if (parsed.dealership && v.dealership.slug !== parsed.dealership) {
      return false;
    }
    if (
      parsed.condition &&
      parsed.condition !== "all" &&
      v.condition !== parsed.condition
    ) {
      return false;
    }
    if (
      parsed.make &&
      v.make.toLowerCase() !== parsed.make.toLowerCase()
    ) {
      return false;
    }
    if (
      parsed.model &&
      !v.model.toLowerCase().includes(parsed.model.toLowerCase())
    ) {
      return false;
    }
    if (
      parsed.bodyStyle &&
      v.bodyStyle.toLowerCase() !== parsed.bodyStyle.toLowerCase()
    ) {
      return false;
    }
    if (parsed.drivetrain) {
      const want = parsed.drivetrain.toUpperCase();
      if (want === "AWD/4WD") {
        if (v.drivetrain !== "AWD" && v.drivetrain !== "4WD") return false;
      } else if (v.drivetrain.toUpperCase() !== want) {
        return false;
      }
    }
    if (parsed.fuelType) {
      const wantFuel = parsed.fuelType.toLowerCase();
      if (wantFuel === "electrified") {
        if (
          v.fuelType !== "Electric" &&
          v.fuelType !== "Plug-In Hybrid" &&
          v.fuelType !== "Hybrid"
        ) {
          return false;
        }
      } else if (v.fuelType.toLowerCase() !== wantFuel) {
        return false;
      }
    }
    if (parsed.minPrice && priceDollars < parsed.minPrice) return false;
    if (parsed.maxPrice && priceDollars > parsed.maxPrice) return false;
    if (parsed.maxMileage && v.mileage > parsed.maxMileage) return false;
    if (parsed.minYear && v.year < parsed.minYear) return false;
    if (
      parsed.tag &&
      !v.aiContent.semanticTags.includes(parsed.tag.toLowerCase())
    ) {
      return false;
    }

    if (parsed.remainingTerms.length > 0) {
      const haystack = [
        v.year,
        v.make,
        v.model,
        v.trim,
        v.bodyStyle,
        v.drivetrain,
        v.fuelType,
        v.engine,
        v.exteriorColor,
        v.interiorColor,
        v.stockNumber,
        v.vin,
        v.dealership.name,
        ...v.features,
        ...v.highlights,
        ...v.aiContent.semanticTags,
      ]
        .join(" ")
        .toLowerCase();

      for (const term of parsed.remainingTerms) {
        if (!haystack.includes(term)) return false;
      }
    }

    return true;
  });

  // Sort results
  const sort = filters.sort ?? "featured";
  filtered.sort((a, b) => {
    switch (sort) {
      case "price_asc":
        return a.salePriceCents - b.salePriceCents;
      case "price_desc":
        return b.salePriceCents - a.salePriceCents;
      case "mileage_asc":
        return a.mileage - b.mileage;
      case "year_desc":
        return b.year - a.year || a.salePriceCents - b.salePriceCents;
      case "savings_desc":
        return (
          b.msrpCents -
          b.salePriceCents -
          (a.msrpCents - a.salePriceCents)
        );
      case "featured":
      default: {
        // Price-drop + new/cpo + balanced dealership mix
        const aDrop = a.previousPriceCents ? 1 : 0;
        const bDrop = b.previousPriceCents ? 1 : 0;
        if (bDrop !== aDrop) return bDrop - aDrop;
        return b.year - a.year || a.salePriceCents - b.salePriceCents;
      }
    }
  });

  const facets = computeFacets(all);
  const offset = filters.offset ?? 0;
  const limit = filters.limit ?? filtered.length;

  return {
    vehicles: filtered.slice(offset, offset + limit),
    total: filtered.length,
    facets,
    appliedFilters: {
      ...filters,
      maxPrice: parsed.maxPrice,
      drivetrain: parsed.drivetrain,
      bodyStyle: parsed.bodyStyle,
      fuelType: parsed.fuelType,
      tag: parsed.tag,
    },
  };
}

function parseNaturalLanguageIntent(
  filters: SearchFilters
): SearchFilters & { remainingTerms: string[] } {
  const out: SearchFilters & { remainingTerms: string[] } = {
    ...filters,
    remainingTerms: [],
  };

  if (!filters.q || !filters.q.trim()) return out;

  let q = filters.q.toLowerCase().trim();

  // Extract "under $35k" / "under 35000" / "below 30k"
  const underMatch = q.match(/(?:under|below|max|less than)\s*\$?\s*(\d{2,6})(k)?/i);
  if (underMatch && !out.maxPrice) {
    const rawNum = Number(underMatch[1]);
    out.maxPrice = underMatch[2] || rawNum < 200 ? rawNum * 1000 : rawNum;
    q = q.replace(underMatch[0], " ");
  }

  // Extract 3-row / third row / 7 passenger
  if (/\b(3[- ]?row|third[- ]?row|7[- ]?pass|7[- ]?seat|family)\b/i.test(q)) {
    out.tag = out.tag ?? "3-row-family";
    q = q.replace(/\b(3[- ]?row|third[- ]?row|7[- ]?pass|7[- ]?seat|family)\b/gi, " ");
  }

  // Extract winter / snow / awd / 4wd
  if (/\b(winter|snow|4x4|4wd|awd|all[- ]?wheel)\b/i.test(q) && !out.drivetrain) {
    out.drivetrain = "AWD/4WD";
    q = q.replace(/\b(winter|snow|4x4|4wd|awd|all[- ]?wheel)\b/gi, " ");
  }

  // Extract EV / hybrid / plug-in
  if (/\b(ev|electric|bev)\b/i.test(q) && !out.fuelType) {
    out.fuelType = "Electric";
    q = q.replace(/\b(ev|electric|bev)\b/gi, " ");
  } else if (/\b(phev|plug[- ]?in|hybrid)\b/i.test(q) && !out.fuelType) {
    out.fuelType = "electrified";
    q = q.replace(/\b(phev|plug[- ]?in|hybrid)\b/gi, " ");
  }

  // Extract body style hints
  if (/\b(suvs?|crossovers?)\b/i.test(q) && !out.bodyStyle) {
    out.bodyStyle = "SUV";
    q = q.replace(/\b(suvs?|crossovers?)\b/gi, " ");
  } else if (/\b(trucks?|pickups?)\b/i.test(q) && !out.bodyStyle) {
    out.bodyStyle = "Truck";
    q = q.replace(/\b(trucks?|pickups?)\b/gi, " ");
  } else if (/\b(vans?|cargo|fleet)\b/i.test(q) && !out.bodyStyle) {
    out.bodyStyle = "Commercial Van";
    q = q.replace(/\b(vans?|cargo|fleet)\b/gi, " ");
  } else if (/\b(sedans?)\b/i.test(q) && !out.bodyStyle) {
    out.bodyStyle = "Sedan";
    q = q.replace(/\b(sedans?)\b/gi, " ");
  }

  // Extract condition hints
  if (/\b(certified|cpo)\b/i.test(q) && !out.condition) {
    out.condition = "cpo";
    q = q.replace(/\b(certified|cpo)\b/gi, " ");
  } else if (/\b(used|pre[- ]?owned)\b/i.test(q) && !out.condition) {
    out.condition = "used";
    q = q.replace(/\b(used|pre[- ]?owned)\b/gi, " ");
  } else if (/\b(new)\b/i.test(q) && !out.condition) {
    out.condition = "new";
    q = q.replace(/\b(new)\b/gi, " ");
  }

  const stopWords = new Set([
    "a",
    "an",
    "the",
    "for",
    "in",
    "with",
    "near",
    "best",
    "show",
    "me",
    "find",
    "good",
    "perrysburg",
    "toledo",
    "ohio",
    "oh",
    "maumee",
    "cars",
    "car",
    "vehicle",
    "vehicles",
    "auto",
    "mall",
    "i",
    "want",
    "need",
    "looking",
    "to",
    "and",
    "or",
  ]);

  out.remainingTerms = q
    .split(/[^a-z0-9.-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  return out;
}

function computeFacets(vehicles: VehicleWithDetails[]): FacetCounts {
  const dealerCounts = new Map<string, number>();
  const conditionCounts = new Map<VehicleCondition, number>();
  const makeCounts = new Map<string, number>();
  const bodyCounts = new Map<string, number>();
  const driveCounts = new Map<string, number>();
  const fuelCounts = new Map<string, number>();

  for (const v of vehicles) {
    dealerCounts.set(v.dealership.slug, (dealerCounts.get(v.dealership.slug) ?? 0) + 1);
    conditionCounts.set(v.condition, (conditionCounts.get(v.condition) ?? 0) + 1);
    makeCounts.set(v.make, (makeCounts.get(v.make) ?? 0) + 1);
    bodyCounts.set(v.bodyStyle, (bodyCounts.get(v.bodyStyle) ?? 0) + 1);
    driveCounts.set(v.drivetrain, (driveCounts.get(v.drivetrain) ?? 0) + 1);
    fuelCounts.set(v.fuelType, (fuelCounts.get(v.fuelType) ?? 0) + 1);
  }

  return {
    dealerships: CAMPUS_DEALERSHIPS.map((d) => ({
      slug: d.slug,
      name: d.shortName,
      count: dealerCounts.get(d.slug) ?? 0,
    })),
    conditions: (["new", "cpo", "used"] as VehicleCondition[]).map((c) => ({
      value: c,
      count: conditionCounts.get(c) ?? 0,
    })),
    makes: Array.from(makeCounts.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
    bodyStyles: Array.from(bodyCounts.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count),
    drivetrains: Array.from(driveCounts.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count),
    fuelTypes: Array.from(fuelCounts.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count),
  };
}

// =============================================================================
// Leads, Outbound Clicks, AI Re-Enrichment & Admin Ops
// =============================================================================
export async function saveLead(lead: LeadRecord): Promise<LeadRecord> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO leads (
        id, vin, dealership_id, lead_type, first_name, last_name, email, phone,
        preferred_date, comments, chat_summary, adf_xml_payload, delivery_status, utm_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        lead.id,
        lead.vin ?? null,
        lead.dealershipId,
        lead.leadType,
        lead.firstName,
        lead.lastName,
        lead.email,
        lead.phone ?? null,
        lead.preferredDate ?? null,
        lead.comments ?? null,
        lead.chatSummary ?? null,
        lead.adfXmlPayload,
        lead.deliveryStatus,
        lead.utm ? JSON.stringify(lead.utm) : null,
        lead.createdAt
      )
      .run();
    return lead;
  }

  memoryStore.leads.unshift(lead);
  return lead;
}

export async function listLeads(limit = 50): Promise<LeadRecord[]> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  if (env.DB) {
    const res = await env.DB.prepare(
      "SELECT * FROM leads ORDER BY created_at DESC LIMIT ?"
    )
      .bind(limit)
      .all<Record<string, unknown>>();
    return (res.results ?? []).map((r) => ({
      id: String(r.id),
      vin: r.vin ? String(r.vin) : undefined,
      dealershipId: String(r.dealership_id),
      leadType: String(r.lead_type) as LeadRecord["leadType"],
      firstName: String(r.first_name),
      lastName: String(r.last_name),
      email: String(r.email),
      phone: r.phone ? String(r.phone) : undefined,
      preferredDate: r.preferred_date ? String(r.preferred_date) : undefined,
      comments: r.comments ? String(r.comments) : undefined,
      chatSummary: r.chat_summary ? String(r.chat_summary) : undefined,
      adfXmlPayload: String(r.adf_xml_payload),
      deliveryStatus: String(r.delivery_status) as LeadRecord["deliveryStatus"],
      utm: r.utm_json ? JSON.parse(String(r.utm_json)) : undefined,
      createdAt: String(r.created_at),
    }));
  }

  return memoryStore.leads.slice(0, limit);
}

export async function recordOutboundClick(
  click: OutboundClickRecord
): Promise<void> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO outbound_clicks (id, vin, dealership_id, target_url, referrer, utm_source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        click.id,
        click.vin,
        click.dealershipId,
        click.targetUrl,
        click.referrer ?? null,
        click.utmSource ?? null,
        click.createdAt
      )
      .run();
    return;
  }

  memoryStore.outboundClicks.unshift(click);
}

export async function listSyncRuns(limit = 20): Promise<SyncRunRecord[]> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  if (env.DB) {
    const res = await env.DB.prepare(
      "SELECT * FROM sync_runs ORDER BY started_at DESC LIMIT ?"
    )
      .bind(limit)
      .all<Record<string, unknown>>();
    return (res.results ?? []).map((r) => ({
      id: String(r.id),
      adapterName: String(r.adapter_name),
      status: String(r.status) as SyncRunRecord["status"],
      addedCount: Number(r.added_count),
      updatedCount: Number(r.updated_count),
      markedSoldCount: Number(r.marked_sold_count),
      enrichedCount: Number(r.enriched_count),
      errors: JSON.parse(String(r.errors_json || "[]")),
      startedAt: String(r.started_at),
      completedAt: r.completed_at ? String(r.completed_at) : undefined,
    }));
  }

  return memoryStore.syncRuns.slice(0, limit);
}

export async function getOutboundClickCount(): Promise<number> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  if (env.DB) {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) as cnt FROM outbound_clicks"
    ).first<{ cnt: number }>();
    return Number(row?.cnt ?? 0);
  }
  return memoryStore.outboundClicks.length;
}

export async function enrichSingleVehicleByVin(vin: string): Promise<{
  vehicle: VehicleWithDetails;
  usedGemini: boolean;
  warning?: string;
} | null> {
  const env = await getWorkerEnv();
  await ensureInitialized(env.DB);

  const vehicle = await getVehicleBySlugOrVin(vin);
  if (!vehicle) return null;

  const result = await enrichVehicleWithGemini(
    vehicle,
    vehicle.dealership,
    env.GEMINI_API_KEY
  );

  if (env.DB) {
    await upsertVehicleAiContentD1(env.DB, result.content);
  } else {
    memoryStore.aiContent.set(vehicle.vin, result.content);
  }

  return {
    vehicle: { ...vehicle, aiContent: result.content },
    usedGemini: result.usedGemini,
    warning: result.warning,
  };
}

export async function getCampusStats(): Promise<{
  totalActive: number;
  newCount: number;
  cpoCount: number;
  usedCount: number;
  evHybridCount: number;
  priceDropCount: number;
  minPriceDollars: number;
  maxPriceDollars: number;
  byDealership: Array<{ dealership: Dealership; count: number; startingPrice: number }>;
}> {
  const all = await getAllVehicles();
  const prices = all.map((v) => Math.round(v.salePriceCents / 100));

  return {
    totalActive: all.length,
    newCount: all.filter((v) => v.condition === "new").length,
    cpoCount: all.filter((v) => v.condition === "cpo").length,
    usedCount: all.filter((v) => v.condition === "used").length,
    evHybridCount: all.filter((v) =>
      ["Electric", "Plug-In Hybrid", "Hybrid"].includes(v.fuelType)
    ).length,
    priceDropCount: all.filter(
      (v) => v.previousPriceCents && v.previousPriceCents > v.salePriceCents
    ).length,
    minPriceDollars: prices.length ? Math.min(...prices) : 0,
    maxPriceDollars: prices.length ? Math.max(...prices) : 0,
    byDealership: CAMPUS_DEALERSHIPS.map((dealership) => {
      const subset = all.filter((v) => v.dealershipId === dealership.id);
      const subPrices = subset.map((v) => Math.round(v.salePriceCents / 100));
      return {
        dealership,
        count: subset.length,
        startingPrice: subPrices.length ? Math.min(...subPrices) : 0,
      };
    }),
  };
}
