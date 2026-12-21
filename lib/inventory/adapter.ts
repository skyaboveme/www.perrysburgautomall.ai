import { DEALERSHIP_BY_SLUG } from "../dealerships";
import type {
  BodyStyle,
  Drivetrain,
  FuelType,
  InventorySourceAdapter,
  RawVehicleRecord,
  VehicleCondition,
  VehicleRecord,
} from "../types";
import { SEED_RAW_VEHICLES } from "./seed-data";

export function slugifyPart(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildVehicleSlug(raw: {
  condition: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  vin: string;
}): string {
  const parts = [
    raw.condition === "cpo" ? "certified" : raw.condition,
    String(raw.year),
    raw.make,
    raw.model,
    raw.trim,
    raw.vin.slice(-6),
  ];
  return parts.map(slugifyPart).filter(Boolean).join("-");
}

export function normalizeRawVehicle(
  raw: RawVehicleRecord,
  adapterName: string
): VehicleRecord {
  const dealership = DEALERSHIP_BY_SLUG.get(raw.dealershipSlug);
  if (!dealership) {
    throw new Error(`Unknown dealership slug: ${raw.dealershipSlug}`);
  }

  const now = new Date().toISOString();
  const daysInStock =
    raw.daysInStock ??
    (raw.condition === "used"
      ? 38
      : raw.condition === "cpo"
      ? 29
      : 16);

  const wholesaleEligible =
    raw.condition !== "new" &&
    (daysInStock >= 55 || Boolean(raw.wholesaleFloorDollars));

  const wholesaleFloorCents = wholesaleEligible
    ? Math.round(
        (raw.wholesaleFloorDollars ?? Math.round(raw.salePriceDollars * 0.87)) *
          100
      )
    : undefined;

  const gvwrLbs =
    raw.gvwrLbs ??
    (raw.bodyStyle === "Commercial Van"
      ? 8600
      : raw.model.includes("2500") || raw.model.includes("3500")
      ? 11350
      : raw.bodyStyle === "Truck"
      ? 7100
      : raw.model === "Yukon" ||
        raw.model === "XC90" ||
        raw.model === "Enclave" ||
        raw.model === "Atlas" ||
        raw.model === "Acadia"
      ? 6200
      : undefined);

  const section179Eligible =
    raw.section179Eligible ??
    Boolean(
      gvwrLbs &&
        gvwrLbs > 6000 &&
        (raw.bodyStyle === "Commercial Van" ||
          raw.bodyStyle === "Truck" ||
          raw.model === "Yukon" ||
          raw.model === "XC90" ||
          raw.model === "Enclave" ||
          raw.model === "Atlas" ||
          raw.model === "Acadia")
    );

  return {
    vin: raw.vin.toUpperCase().trim(),
    stockNumber: raw.stockNumber.toUpperCase().trim(),
    dealershipId: dealership.id,
    status: raw.status ?? "active",
    condition: raw.condition,
    year: raw.year,
    make: raw.make.trim(),
    model: raw.model.trim(),
    trim: raw.trim.trim(),
    bodyStyle: raw.bodyStyle,
    drivetrain: raw.drivetrain,
    fuelType: raw.fuelType,
    transmission: raw.transmission.trim(),
    engine: raw.engine.trim(),
    mpgCity: raw.mpgCity,
    mpgHwy: raw.mpgHwy,
    evRangeMiles: raw.evRangeMiles,
    mileage: Math.max(0, Math.round(raw.mileage)),
    exteriorColor: raw.exteriorColor.trim(),
    exteriorHex: raw.exteriorHex || "#334155",
    interiorColor: raw.interiorColor.trim(),
    seatingCapacity: raw.seatingCapacity || 5,
    towingCapacityLbs: raw.towingCapacityLbs,
    msrpCents: Math.round(raw.msrpDollars * 100),
    salePriceCents: Math.round(raw.salePriceDollars * 100),
    previousPriceCents: raw.previousPriceDollars
      ? Math.round(raw.previousPriceDollars * 100)
      : undefined,
    features: raw.features,
    highlights: raw.highlights,
    dealerVdpUrl: raw.dealerVdpUrl,
    slug: buildVehicleSlug(raw),
    sourceAdapter: adapterName,
    daysInStock,
    wholesaleEligible,
    wholesaleFloorCents,
    gvwrLbs,
    section179Eligible,
    firstSeenAt: now,
    lastSyncedAt: now,
  };
}

/**
 * Phase 1 Seed Adapter — 37 rich, realistic Perrysburg Auto Mall campus vehicles
 * spanning Buick GMC, Volkswagen, Volvo, and Pre-Owned & Commercial.
 */
export class SeedInventoryAdapter implements InventorySourceAdapter {
  readonly name = "seed-campus-v1";
  readonly description =
    "Realistic seed inventory covering Cronin Buick GMC, Volkswagen of Perrysburg, Volvo Cars of Perrysburg, and Pre-Owned/Commercial.";

  async fetchRawRecords(): Promise<RawVehicleRecord[]> {
    return SEED_RAW_VEHICLES;
  }

  normalize(raw: RawVehicleRecord): VehicleRecord {
    return normalizeRawVehicle(raw, this.name);
  }
}

/**
 * Phase 2+ Production-Ready Syndication CSV Adapter (vAuto / HomeNet / Dealer.com)
 * Accepts a CSV string (from SFTP bridge, R2 drop, or HTTP feed) and maps standard
 * automotive syndication columns into the normalized VehicleRecord schema.
 */
export class CsvSyndicationAdapter implements InventorySourceAdapter {
  readonly name = "csv-syndication";
  readonly description =
    "Maps vAuto / HomeNet / Dealer.com CSV inventory feeds into unified PerrysburgAutoMall.AI records.";

  constructor(
    private readonly csvText: string,
    private readonly defaultDealershipSlug = "used-commercial"
  ) {}

  async fetchRawRecords(): Promise<RawVehicleRecord[]> {
    const lines = this.csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];

    const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase().trim());
    const idx = (names: string[]) =>
      headers.findIndex((h) => names.includes(h));

    const records: RawVehicleRecord[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvRow(lines[i]);
      const get = (names: string[], fallback = "") => {
        const colIdx = idx(names);
        return colIdx >= 0 && cols[colIdx] ? cols[colIdx].trim() : fallback;
      };

      const vin = get(["vin"]);
      if (!vin || vin.length < 11) continue;

      const conditionRaw = get(["type", "condition", "newused"], "used").toLowerCase();
      const condition: VehicleCondition = conditionRaw.includes("new")
        ? "new"
        : conditionRaw.includes("cert") || conditionRaw === "cpo"
        ? "cpo"
        : "used";

      const make = get(["make"], "GMC");
      const inferredSlug =
        get(["dealership_slug", "dealer_slug"]) ||
        inferDealershipSlug(make, condition, this.defaultDealershipSlug);

      const salePrice = Number(get(["price", "sale_price", "internet_price"], "0").replace(/[^0-9.]/g, ""));
      const msrp = Number(get(["msrp", "list_price"], String(salePrice)).replace(/[^0-9.]/g, "")) || salePrice;

      records.push({
        vin,
        stockNumber: get(["stock", "stock_number", "stock#"], vin.slice(-6)),
        dealershipSlug: inferredSlug,
        condition,
        year: Number(get(["year"], "2025")) || 2025,
        make,
        model: get(["model"], "Vehicle"),
        trim: get(["trim", "series"], "Base"),
        bodyStyle: normalizeBodyStyle(get(["body", "body_style"], "SUV")),
        drivetrain: normalizeDrivetrain(get(["drivetrain", "drive"], "AWD")),
        fuelType: normalizeFuelType(get(["fuel", "fuel_type"], "Gasoline")),
        transmission: get(["transmission", "trans"], "Automatic"),
        engine: get(["engine", "engine_description"], "Turbocharged I4"),
        mpgCity: parseOptionalInt(get(["mpg_city", "city_mpg"])),
        mpgHwy: parseOptionalInt(get(["mpg_hwy", "highway_mpg"])),
        evRangeMiles: parseOptionalInt(get(["ev_range", "electric_range"])),
        mileage: Number(get(["miles", "mileage", "odometer"], "0").replace(/[^0-9]/g, "")) || 0,
        exteriorColor: get(["ext_color", "exterior_color", "color"], "Summit White"),
        exteriorHex: colorNameToHex(get(["ext_color", "exterior_color", "color"], "")),
        interiorColor: get(["int_color", "interior_color"], "Jet Black"),
        seatingCapacity: parseOptionalInt(get(["seating", "passengers"])) ?? 5,
        towingCapacityLbs: parseOptionalInt(get(["towing_lbs", "towing_capacity"])),
        msrpDollars: msrp,
        salePriceDollars: salePrice,
        features: get(["features", "options"])
          .split(/[|;,]/)
          .map((f) => f.trim())
          .filter(Boolean)
          .slice(0, 12),
        highlights: [condition.toUpperCase(), normalizeDrivetrain(get(["drivetrain", "drive"], "AWD"))],
        dealerVdpUrl: get(["vdp_url", "link", "url"], "https://www.perrysburgautomall.com"),
        imageUrls: get(["image_urls", "images", "photos", "image_link"])
          .split(/[|;]/)
          .map((u) => u.trim())
          .filter((u) => u.startsWith("http")),
      });
    }
    return records;
  }

  normalize(raw: RawVehicleRecord): VehicleRecord {
    return normalizeRawVehicle(raw, this.name);
  }
}

function parseCsvRow(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseOptionalInt(v: string): number | undefined {
  const n = parseInt(v.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function inferDealershipSlug(
  make: string,
  condition: VehicleCondition,
  fallback: string
): string {
  const m = make.toLowerCase();
  if (condition === "used") return "used-commercial";
  if (m === "buick" || m === "gmc") return "buick-gmc";
  if (m === "volkswagen" || m === "vw") return "volkswagen";
  if (m === "volvo") return "volvo";
  return fallback;
}

function normalizeBodyStyle(v: string): BodyStyle {
  const s = v.toLowerCase();
  if (s.includes("truck") || s.includes("pickup") || s.includes("crew")) return "Truck";
  if (s.includes("van") || s.includes("cargo")) return "Commercial Van";
  if (s.includes("sedan")) return "Sedan";
  if (s.includes("hatch")) return "Hatchback";
  if (s.includes("wagon")) return "Wagon";
  return "SUV";
}

function normalizeDrivetrain(v: string): Drivetrain {
  const s = v.toLowerCase();
  if (s.includes("4wd") || s.includes("4x4")) return "4WD";
  if (s.includes("awd") || s.includes("all")) return "AWD";
  if (s.includes("rwd") || s.includes("rear")) return "RWD";
  return "FWD";
}

function normalizeFuelType(v: string): FuelType {
  const s = v.toLowerCase();
  if (s.includes("plug") || s.includes("phev")) return "Plug-In Hybrid";
  if (s.includes("elec") || s.includes("ev") || s.includes("bev")) return "Electric";
  if (s.includes("hybrid")) return "Hybrid";
  if (s.includes("diesel")) return "Diesel";
  return "Gasoline";
}

function colorNameToHex(color: string): string {
  const c = color.toLowerCase();
  if (c.includes("white") || c.includes("frost")) return "#F8FAFC";
  if (c.includes("black") || c.includes("onyx") || c.includes("ebony")) return "#18181B";
  if (c.includes("red") || c.includes("cinnabar")) return "#B91C1C";
  if (c.includes("blue") || c.includes("denim")) return "#1D4ED8";
  if (c.includes("green") || c.includes("sage") || c.includes("avocado")) return "#3F6212";
  if (c.includes("silver")) return "#CBD5E1";
  if (c.includes("bronze") || c.includes("brown")) return "#57412F";
  if (c.includes("yellow") || c.includes("gold")) return "#CA8A04";
  return "#475569";
}
