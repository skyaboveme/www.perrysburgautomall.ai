-- PerrysburgAutoMall.AI — Cloudflare D1 Schema (SQLite)
-- Migration 0001: Core dealerships, unified vehicle inventory, AI enrichment,
-- SEO landing pages, hybrid leads (ADF/XML), outbound attribution, and sync runs.

CREATE TABLE IF NOT EXISTS dealerships (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  division_type TEXT NOT NULL, -- 'franchise' | 'preowned_commercial'
  brands_json TEXT NOT NULL, -- JSON array of brand strings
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
  hours_json TEXT NOT NULL, -- JSON array of { days, open, close }
  accent_color TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS vehicles (
  vin TEXT PRIMARY KEY,
  stock_number TEXT NOT NULL UNIQUE,
  dealership_id TEXT NOT NULL REFERENCES dealerships(id),
  status TEXT NOT NULL DEFAULT 'active', -- 'active' | 'pending' | 'sold'
  condition TEXT NOT NULL, -- 'new' | 'cpo' | 'used'
  year INTEGER NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  trim TEXT NOT NULL,
  body_style TEXT NOT NULL, -- 'SUV' | 'Truck' | 'Sedan' | 'Hatchback' | 'Wagon' | 'Commercial Van'
  drivetrain TEXT NOT NULL, -- 'AWD' | '4WD' | 'FWD' | 'RWD'
  fuel_type TEXT NOT NULL, -- 'Gasoline' | 'Hybrid' | 'Plug-In Hybrid' | 'Electric' | 'Diesel'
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
  features_json TEXT NOT NULL, -- JSON array of verified features
  highlights_json TEXT NOT NULL, -- JSON array of short verified badges
  dealer_vdp_url TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  source_adapter TEXT NOT NULL DEFAULT 'seed',
  first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_synced_at TEXT NOT NULL DEFAULT (datetime('now')),
  sold_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_dealership ON vehicles(dealership_id, status);
CREATE INDEX IF NOT EXISTS idx_vehicles_make_model ON vehicles(make, model, status);
CREATE INDEX IF NOT EXISTS idx_vehicles_condition_price ON vehicles(condition, sale_price_cents);
CREATE INDEX IF NOT EXISTS idx_vehicles_body_drivetrain ON vehicles(body_style, drivetrain, status);

CREATE TABLE IF NOT EXISTS vehicle_media (
  id TEXT PRIMARY KEY,
  vin TEXT NOT NULL REFERENCES vehicles(vin) ON DELETE CASCADE,
  r2_key TEXT,
  source_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  ai_alt_text TEXT NOT NULL,
  angle_tag TEXT NOT NULL DEFAULT 'exterior-front'
);

CREATE INDEX IF NOT EXISTS idx_vehicle_media_vin ON vehicle_media(vin, sort_order);

CREATE TABLE IF NOT EXISTS vehicle_ai_content (
  vin TEXT PRIMARY KEY REFERENCES vehicles(vin) ON DELETE CASCADE,
  content_hash TEXT NOT NULL,
  headline TEXT NOT NULL,
  editorial_summary TEXT NOT NULL,
  local_fit_bullets_json TEXT NOT NULL, -- JSON array of strings
  faqs_json TEXT NOT NULL, -- JSON array of { question, answer }
  semantic_tags_json TEXT NOT NULL, -- JSON array of lifestyle tags
  comparison_notes TEXT NOT NULL,
  fact_check_passed INTEGER NOT NULL DEFAULT 1,
  model_version TEXT NOT NULL,
  generated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS seo_landing_pages (
  slug TEXT PRIMARY KEY,
  page_type TEXT NOT NULL, -- 'facet' | 'guide' | 'comparison'
  title TEXT NOT NULL,
  h1 TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  intro_copy TEXT NOT NULL,
  body_sections_json TEXT NOT NULL, -- JSON array of { heading, body }
  faqs_json TEXT NOT NULL, -- JSON array of { question, answer }
  filter_query_json TEXT NOT NULL, -- JSON SearchFilters object
  min_inventory_threshold INTEGER NOT NULL DEFAULT 3,
  is_indexable INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  vin TEXT REFERENCES vehicles(vin),
  dealership_id TEXT NOT NULL REFERENCES dealerships(id),
  lead_type TEXT NOT NULL, -- 'availability' | 'test_drive' | 'eprice' | 'trade_in' | 'chat_handoff' | 'fleet'
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  preferred_date TEXT,
  comments TEXT,
  chat_summary TEXT,
  adf_xml_payload TEXT NOT NULL,
  delivery_status TEXT NOT NULL DEFAULT 'queued', -- 'queued' | 'delivered' | 'logged_local' | 'failed'
  utm_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_leads_dealership ON leads(dealership_id, created_at DESC);

CREATE TABLE IF NOT EXISTS outbound_clicks (
  id TEXT PRIMARY KEY,
  vin TEXT NOT NULL REFERENCES vehicles(vin),
  dealership_id TEXT NOT NULL REFERENCES dealerships(id),
  target_url TEXT NOT NULL,
  referrer TEXT,
  utm_source TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_outbound_clicks_vin ON outbound_clicks(vin, created_at DESC);

CREATE TABLE IF NOT EXISTS sync_runs (
  id TEXT PRIMARY KEY,
  adapter_name TEXT NOT NULL,
  status TEXT NOT NULL, -- 'completed' | 'failed'
  added_count INTEGER NOT NULL DEFAULT 0,
  updated_count INTEGER NOT NULL DEFAULT 0,
  marked_sold_count INTEGER NOT NULL DEFAULT 0,
  enriched_count INTEGER NOT NULL DEFAULT 0,
  errors_json TEXT NOT NULL DEFAULT '[]',
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT
);
