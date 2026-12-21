import campusFeedSnapshot from "../../data/feeds/perrysburg-campus-feed.json";
import type {
  BodyStyle,
  Drivetrain,
  FuelType,
  InventorySourceAdapter,
  RawVehicleRecord,
  VehicleCondition,
  VehicleRecord,
} from "../types";
import { CsvSyndicationAdapter, normalizeRawVehicle } from "./adapter";

export interface CampusJsonFeedEnvelope {
  schemaVersion: string;
  feedId: string;
  provider: string;
  generatedAt: string;
  recordCount: number;
  vehicles: Array<
    Partial<RawVehicleRecord> & {
      vin: string;
      stockNumber: string;
      year: number;
      make: string;
      model: string;
      salePriceDollars: number;
    }
  >;
}

function colorToHex(color: string): string {
  const c = color.toLowerCase();
  if (c.includes("white") || c.includes("pearl") && c.includes("white")) return "#F8FAFC";
  if (c.includes("black") || c.includes("onyx")) return "#18181B";
  if (c.includes("red") || c.includes("cherry")) return "#991B1B";
  if (c.includes("blue") || c.includes("denim") || c.includes("harbor")) return "#1E3A8A";
  if (c.includes("green") || c.includes("moss")) return "#3F6212";
  if (c.includes("sandstone") || c.includes("beige")) return "#A8A29E";
  if (c.includes("silver") || c.includes("sterling")) return "#94A3B8";
  return "#475569";
}

function cleanBodyStyle(v?: string): BodyStyle {
  const s = (v || "SUV").toLowerCase();
  if (s.includes("truck") || s.includes("pickup")) return "Truck";
  if (s.includes("van") || s.includes("cutaway") || s.includes("cargo")) {
    return "Commercial Van";
  }
  if (s.includes("sedan")) return "Sedan";
  if (s.includes("hatch")) return "Hatchback";
  if (s.includes("wagon")) return "Wagon";
  return "SUV";
}

function cleanDrivetrain(v?: string): Drivetrain {
  const s = (v || "AWD").toUpperCase();
  if (s.includes("4WD") || s.includes("4X4")) return "4WD";
  if (s.includes("AWD")) return "AWD";
  if (s.includes("RWD")) return "RWD";
  return "FWD";
}

function cleanFuelType(v?: string): FuelType {
  const s = (v || "Gasoline").toLowerCase();
  if (s.includes("plug") || s.includes("electric/gasoline") || s.includes("phev")) {
    return "Plug-In Hybrid";
  }
  if (s.includes("electric") || s === "ev") return "Electric";
  if (s.includes("hybrid")) return "Hybrid";
  if (s.includes("diesel")) return "Diesel";
  return "Gasoline";
}

function inferDealership(make: string, condition: VehicleCondition, explicit?: string): string {
  if (explicit) return explicit;
  const m = make.toLowerCase();
  if (condition === "used") return "used-commercial";
  if (m === "buick" || m === "gmc") return "buick-gmc";
  if (m === "volkswagen" || m === "vw") return "volkswagen";
  if (m === "volvo") return "volvo";
  return "used-commercial";
}

function buildHighlights(raw: RawVehicleRecord): string[] {
  const out: string[] = [];
  if (raw.condition === "cpo") out.push("Certified Pre-Owned");
  if (raw.fuelType === "Electric" && raw.evRangeMiles) {
    out.push(`${raw.evRangeMiles} Mi EV Range`);
  } else if (raw.fuelType === "Plug-In Hybrid") {
    out.push("Plug-In Hybrid");
  }
  if (raw.msrpDollars - raw.salePriceDollars >= 2500) {
    out.push(`Save $${(raw.msrpDollars - raw.salePriceDollars).toLocaleString()}`);
  }
  if (raw.drivetrain === "AWD" || raw.drivetrain === "4WD") {
    out.push(`${raw.drivetrain} Winter Ready`);
  }
  if (raw.bodyStyle === "Commercial Van" || raw.section179Eligible) {
    out.push("Section 179 Eligible");
  }
  if (raw.mpgHwy && raw.mpgHwy >= 28) {
    out.push(`${raw.mpgHwy} Hwy MPG`);
  }
  return out.slice(0, 3);
}

/**
 * Production Feed Adapter for PerrysburgAutoMall.AI.
 *
 * - When `remoteFeedUrl` (from `INVENTORY_FEED_URL`) is provided, fetches and parses
 *   either a JSON syndication feed or a standard vAuto/HomeNet/Dealer.com CSV feed.
 * - Otherwise loads the structured real-vehicle campus feed snapshot
 *   (`data/feeds/perrysburg-campus-feed.json`) extracted from perrysburgautomall.com.
 */
export class CampusFeedAdapter implements InventorySourceAdapter {
  readonly name: string;
  readonly description: string;

  constructor(private readonly remoteFeedUrl?: string) {
    this.name = remoteFeedUrl ? "live-remote-feed-v1" : "campus-feed-v1";
    this.description = remoteFeedUrl
      ? `Live remote inventory feed (${remoteFeedUrl})`
      : `Structured campus feed snapshot (${campusFeedSnapshot.feedId}, ${campusFeedSnapshot.recordCount} real perrysburgautomall.com vehicles)`;
  }

  async fetchRawRecords(): Promise<RawVehicleRecord[]> {
    let envelope = campusFeedSnapshot as CampusJsonFeedEnvelope;

    if (this.remoteFeedUrl) {
      const res = await fetch(this.remoteFeedUrl, {
        headers: { Accept: "application/json, text/csv, text/plain" },
      });
      if (!res.ok) {
        throw new Error(`Remote feed returned HTTP ${res.status}`);
      }
      const contentType = res.headers.get("content-type") || "";
      const body = await res.text();
      if (contentType.includes("csv") || !body.trim().startsWith("{")) {
        const csvAdapter = new CsvSyndicationAdapter(body);
        return csvAdapter.fetchRawRecords();
      }
      envelope = JSON.parse(body) as CampusJsonFeedEnvelope;
    }

    return (envelope.vehicles || []).map((item): RawVehicleRecord => {
      const condition: VehicleCondition =
        item.condition === "new" || item.condition === "cpo" || item.condition === "used"
          ? item.condition
          : "used";
      const salePriceDollars = Number(item.salePriceDollars) || 0;
      const msrpDollars = Number(item.msrpDollars) || salePriceDollars;
      const fuelType = cleanFuelType(item.fuelType);
      const bodyStyle = cleanBodyStyle(item.bodyStyle);
      const drivetrain = cleanDrivetrain(item.drivetrain);
      const exteriorColor = item.exteriorColor || "Summit White";

      const normalized: RawVehicleRecord = {
        vin: item.vin,
        stockNumber: item.stockNumber,
        dealershipSlug: inferDealership(item.make, condition, item.dealershipSlug),
        condition,
        year: Number(item.year),
        make: item.make,
        model: item.model,
        trim: item.trim || "Base",
        bodyStyle,
        drivetrain,
        fuelType,
        transmission: item.transmission || "Automatic",
        engine: item.engine || (fuelType === "Electric" ? "Electric Motor" : "Turbocharged I4"),
        mpgCity: fuelType === "Electric" ? undefined : item.mpgCity ?? undefined,
        mpgHwy: fuelType === "Electric" ? undefined : item.mpgHwy ?? undefined,
        evRangeMiles: item.evRangeMiles ?? undefined,
        mileage: Number(item.mileage ?? 0),
        exteriorColor,
        exteriorHex: item.exteriorHex || colorToHex(exteriorColor),
        interiorColor: item.interiorColor || "Jet Black",
        seatingCapacity: item.seatingCapacity ?? (item.model.includes("Enclave") || item.model.includes("Atlas") && !item.model.includes("Cross") || item.model.includes("XC90") || item.model.includes("EX90") || item.model.includes("Acadia") || item.model.includes("Pilot") ? 7 : 5),
        towingCapacityLbs: item.towingCapacityLbs ?? undefined,
        msrpDollars,
        salePriceDollars,
        previousPriceDollars: item.previousPriceDollars ?? undefined,
        features:
          item.features && item.features.length > 0
            ? item.features
            : [
                `${drivetrain} ${bodyStyle}`,
                `${item.transmission || "Automatic"} Transmission`,
                `${exteriorColor} Exterior`,
              ],
        highlights: [],
        dealerVdpUrl:
          item.dealerVdpUrl || "https://www.perrysburgautomall.com/all-inventory/index.htm",
        imageUrls: item.imageUrls && item.imageUrls.length > 0 ? item.imageUrls : undefined,
        daysInStock: item.daysInStock,
        wholesaleFloorDollars: item.wholesaleFloorDollars,
        gvwrLbs: item.gvwrLbs,
        section179Eligible: item.section179Eligible,
      };

      normalized.highlights = buildHighlights(normalized);
      return normalized;
    });
  }

  normalize(raw: RawVehicleRecord): VehicleRecord {
    return normalizeRawVehicle(raw, this.name);
  }
}

export function getCampusFeedSnapshotEnvelope(): CampusJsonFeedEnvelope {
  return campusFeedSnapshot as CampusJsonFeedEnvelope;
}
