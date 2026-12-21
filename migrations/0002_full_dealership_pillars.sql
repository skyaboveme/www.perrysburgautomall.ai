-- PerrysburgAutoMall.AI — Migration 0002
-- Adds aged-unit wholesale liquidation tracking, Section 179 commercial attributes,
-- 24/7 Service & Parts AI bookings, and B2B/B2C OEM Collision Center intakes.

ALTER TABLE vehicles ADD COLUMN days_in_stock INTEGER NOT NULL DEFAULT 18;
ALTER TABLE vehicles ADD COLUMN wholesale_eligible INTEGER NOT NULL DEFAULT 0;
ALTER TABLE vehicles ADD COLUMN wholesale_floor_cents INTEGER;
ALTER TABLE vehicles ADD COLUMN gvwr_lbs INTEGER;
ALTER TABLE vehicles ADD COLUMN section_179_eligible INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS wholesale_offers (
  id TEXT PRIMARY KEY,
  vin TEXT NOT NULL REFERENCES vehicles(vin),
  buyer_type TEXT NOT NULL, -- 'dealer' | 'wholesaler' | 'ai_buyer_bot' | 'auction_network'
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  dealer_license TEXT,
  offer_amount_cents INTEGER NOT NULL,
  auto_decision TEXT NOT NULL, -- 'auto_accept_review' | 'counter_ready' | 'below_floor'
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wholesale_offers_vin ON wholesale_offers(vin, created_at DESC);

CREATE TABLE IF NOT EXISTS service_appointments (
  id TEXT PRIMARY KEY,
  dealership_id TEXT NOT NULL REFERENCES dealerships(id),
  booking_channel TEXT NOT NULL DEFAULT 'web_ai', -- 'web_ai' | 'external_agent_api' | 'parts_desk'
  service_category TEXT NOT NULL, -- 'oil_maintenance' | 'ev_battery_service' | 'brakes_tires' | 'factory_recall' | 'oem_parts_order'
  vehicle_year INTEGER NOT NULL,
  vehicle_make TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vin TEXT,
  mileage INTEGER,
  preferred_slot TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  loaner_requested INTEGER NOT NULL DEFAULT 0,
  estimated_price_cents INTEGER,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_service_appts_slot ON service_appointments(preferred_slot, status);

CREATE TABLE IF NOT EXISTS collision_estimates (
  id TEXT PRIMARY KEY,
  intake_type TEXT NOT NULL, -- 'b2c_driver' | 'b2b_adjuster' | 'tow_emergency'
  insurance_carrier TEXT,
  claim_number TEXT,
  adjuster_name TEXT,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  vehicle_year INTEGER NOT NULL,
  vehicle_make TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vin TEXT,
  is_ev_or_hybrid INTEGER NOT NULL DEFAULT 0,
  drivable INTEGER NOT NULL DEFAULT 1,
  needs_tow INTEGER NOT NULL DEFAULT 0,
  damage_area TEXT NOT NULL,
  notes TEXT,
  priority_tier TEXT NOT NULL DEFAULT 'standard', -- 'oem_ev_priority' | 'adjuster_fast_track' | 'tow_urgent' | 'standard'
  status TEXT NOT NULL DEFAULT 'received',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_collision_estimates_created ON collision_estimates(created_at DESC);
