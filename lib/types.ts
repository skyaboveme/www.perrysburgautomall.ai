export type VehicleStatus = "active" | "pending" | "sold";
export type VehicleCondition = "new" | "cpo" | "used";
export type BodyStyle =
  | "SUV"
  | "Truck"
  | "Sedan"
  | "Hatchback"
  | "Wagon"
  | "Commercial Van";
export type Drivetrain = "AWD" | "4WD" | "FWD" | "RWD";
export type FuelType =
  | "Gasoline"
  | "Hybrid"
  | "Plug-In Hybrid"
  | "Electric"
  | "Diesel";

export interface OpeningHoursItem {
  days: string[];
  label: string;
  open: string;
  close: string;
}

export interface Dealership {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  divisionType: "franchise" | "preowned_commercial";
  brands: string[];
  tagline: string;
  description: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  latitude: number;
  longitude: number;
  websiteUrl: string;
  crmAdfEmail: string;
  gbpUrl?: string;
  hours: OpeningHoursItem[];
  accentColor: string;
}

export interface VehicleMedia {
  id: string;
  vin: string;
  r2Key?: string;
  sourceUrl: string;
  sortOrder: number;
  aiAltText: string;
  angleTag: string;
}

export interface VehicleFaq {
  question: string;
  answer: string;
}

export interface VehicleAiContent {
  vin: string;
  contentHash: string;
  headline: string;
  editorialSummary: string;
  localFitBullets: string[];
  faqs: VehicleFaq[];
  semanticTags: string[];
  comparisonNotes: string;
  factCheckPassed: boolean;
  modelVersion: string;
  generatedAt: string;
}

export interface VehicleRecord {
  vin: string;
  stockNumber: string;
  dealershipId: string;
  status: VehicleStatus;
  condition: VehicleCondition;
  year: number;
  make: string;
  model: string;
  trim: string;
  bodyStyle: BodyStyle;
  drivetrain: Drivetrain;
  fuelType: FuelType;
  transmission: string;
  engine: string;
  mpgCity?: number;
  mpgHwy?: number;
  evRangeMiles?: number;
  mileage: number;
  exteriorColor: string;
  exteriorHex: string;
  interiorColor: string;
  seatingCapacity: number;
  towingCapacityLbs?: number;
  msrpCents: number;
  salePriceCents: number;
  previousPriceCents?: number;
  features: string[];
  highlights: string[];
  dealerVdpUrl: string;
  slug: string;
  sourceAdapter: string;
  daysInStock: number;
  wholesaleEligible: boolean;
  wholesaleFloorCents?: number;
  gvwrLbs?: number;
  section179Eligible: boolean;
  firstSeenAt: string;
  lastSyncedAt: string;
  soldAt?: string;
}

export interface VehicleWithDetails extends VehicleRecord {
  dealership: Dealership;
  media: VehicleMedia[];
  aiContent: VehicleAiContent;
}

export interface SearchFilters {
  q?: string;
  dealership?: string;
  condition?: VehicleCondition | "all";
  make?: string;
  model?: string;
  bodyStyle?: BodyStyle | string;
  drivetrain?: Drivetrain | string;
  fuelType?: FuelType | string;
  minPrice?: number; // dollars
  maxPrice?: number; // dollars
  maxMileage?: number;
  minYear?: number;
  tag?: string;
  sort?:
    | "featured"
    | "price_asc"
    | "price_desc"
    | "mileage_asc"
    | "year_desc"
    | "savings_desc";
  limit?: number;
  offset?: number;
  includeSold?: boolean;
}

export interface FacetCounts {
  dealerships: Array<{ slug: string; name: string; count: number }>;
  conditions: Array<{ value: VehicleCondition; count: number }>;
  makes: Array<{ value: string; count: number }>;
  bodyStyles: Array<{ value: string; count: number }>;
  drivetrains: Array<{ value: string; count: number }>;
  fuelTypes: Array<{ value: string; count: number }>;
}

export interface SearchResult {
  vehicles: VehicleWithDetails[];
  total: number;
  facets: FacetCounts;
  appliedFilters: SearchFilters;
}

export interface SeoSection {
  heading: string;
  body: string;
}

export interface SeoLandingPage {
  slug: string;
  pageType: "facet" | "guide" | "comparison";
  title: string;
  h1: string;
  metaDescription: string;
  introCopy: string;
  bodySections: SeoSection[];
  faqs: VehicleFaq[];
  filterQuery: SearchFilters;
  minInventoryThreshold: number;
  isIndexable: boolean;
  updatedAt: string;
}

export type LeadType =
  | "availability"
  | "test_drive"
  | "eprice"
  | "trade_in"
  | "chat_handoff"
  | "fleet";

export interface LeadRecord {
  id: string;
  vin?: string;
  dealershipId: string;
  leadType: LeadType;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  preferredDate?: string;
  comments?: string;
  chatSummary?: string;
  adfXmlPayload: string;
  deliveryStatus: "queued" | "delivered" | "logged_local" | "failed";
  utm?: Record<string, string>;
  createdAt: string;
}

export interface OutboundClickRecord {
  id: string;
  vin: string;
  dealershipId: string;
  targetUrl: string;
  referrer?: string;
  utmSource?: string;
  createdAt: string;
}

export interface SyncRunRecord {
  id: string;
  adapterName: string;
  status: "completed" | "failed";
  addedCount: number;
  updatedCount: number;
  markedSoldCount: number;
  enrichedCount: number;
  errors: string[];
  startedAt: string;
  completedAt?: string;
}

export interface RawVehicleRecord {
  vin: string;
  stockNumber: string;
  dealershipSlug: string;
  status?: VehicleStatus;
  condition: VehicleCondition;
  year: number;
  make: string;
  model: string;
  trim: string;
  bodyStyle: BodyStyle;
  drivetrain: Drivetrain;
  fuelType: FuelType;
  transmission: string;
  engine: string;
  mpgCity?: number;
  mpgHwy?: number;
  evRangeMiles?: number;
  mileage: number;
  exteriorColor: string;
  exteriorHex: string;
  interiorColor: string;
  seatingCapacity: number;
  towingCapacityLbs?: number;
  msrpDollars: number;
  salePriceDollars: number;
  previousPriceDollars?: number;
  features: string[];
  highlights: string[];
  dealerVdpUrl: string;
  imageUrls?: string[];
  daysInStock?: number;
  wholesaleFloorDollars?: number;
  gvwrLbs?: number;
  section179Eligible?: boolean;
}

export interface WholesaleOfferRecord {
  id: string;
  vin: string;
  buyerType: "dealer" | "wholesaler" | "ai_buyer_bot" | "auction_network";
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  dealerLicense?: string;
  offerAmountCents: number;
  autoDecision: "auto_accept_review" | "counter_ready" | "below_floor";
  notes?: string;
  createdAt: string;
}

export interface ServiceAppointmentRecord {
  id: string;
  dealershipId: string;
  bookingChannel: "web_ai" | "external_agent_api" | "parts_desk";
  serviceCategory:
    | "oil_maintenance"
    | "ev_battery_service"
    | "brakes_tires"
    | "factory_recall"
    | "oem_parts_order";
  vehicleYear: number;
  vehicleMake: string;
  vehicleModel: string;
  vin?: string;
  mileage?: number;
  preferredSlot: string;
  customerName: string;
  email: string;
  phone: string;
  loanerRequested: boolean;
  estimatedPriceCents?: number;
  notes?: string;
  status: "confirmed" | "pending";
  createdAt: string;
}

export interface CollisionEstimateRecord {
  id: string;
  intakeType: "b2c_driver" | "b2b_adjuster" | "tow_emergency";
  insuranceCarrier?: string;
  claimNumber?: string;
  adjusterName?: string;
  customerName: string;
  email: string;
  phone: string;
  vehicleYear: number;
  vehicleMake: string;
  vehicleModel: string;
  vin?: string;
  isEvOrHybrid: boolean;
  drivable: boolean;
  needsTow: boolean;
  damageArea: string;
  notes?: string;
  priorityTier:
    | "oem_ev_priority"
    | "adjuster_fast_track"
    | "tow_urgent"
    | "standard";
  status: "received" | "scheduled";
  createdAt: string;
}

export interface InventorySourceAdapter {
  readonly name: string;
  readonly description: string;
  fetchRawRecords(): Promise<RawVehicleRecord[]>;
  normalize(raw: RawVehicleRecord): VehicleRecord;
}
