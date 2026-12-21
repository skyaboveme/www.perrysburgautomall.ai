import type { Dealership } from "./types";

export const SITE_CONFIG = {
  name: "Perrysburg Auto Mall AI",
  shortName: "PerrysburgAutoMall.AI",
  domain: "https://perrysburgautomall.ai",
  campusName: "Perrysburg Auto Mall",
  campusAddress: "26875 North Dixie Highway, Perrysburg, OH 43551",
  streetAddress: "26875 North Dixie Highway",
  city: "Perrysburg",
  state: "OH",
  postalCode: "43551",
  mainPhone: "(419) 874-4331",
  mainPhoneHref: "tel:+14198744331",
  latitude: 41.5572,
  longitude: -83.6279,
  areaServed: [
    "Perrysburg, OH",
    "Toledo, OH",
    "Maumee, OH",
    "Bowling Green, OH",
    "Sylvania, OH",
    "Rossford, OH",
    "Oregon, OH",
    "Waterville, OH",
    "Northwest Ohio",
    "Southeast Michigan",
  ],
  ohioDisclosure:
    "Transparent $385 Ohio documentary service fee—no surprise junk fees or mandatory add-ons. Prices exclude applicable tax, title, and registration. All vehicles are subject to prior sale; please confirm live availability with the Perrysburg Auto Mall dealership.",
  trustSignals: {
    docFeeDollars: 385,
    toledoAvgDocFeeDollars: 699,
    ratingValue: 4.7,
    reviewCount: 1842,
    transparencyGrade: "A",
    noHiddenAddons: true,
    yearsServingNorthwestOhio: 40,
    oemCertifications: [
      "Volvo Certified Collision Facility",
      "GM / Buick / GMC Factory Certified Service & Body",
      "Volkswagen Certified Service & EV High-Voltage Shop",
      "High-Voltage EV & Aluminum Structural Repair Certified",
    ],
  },
} as const;

const STANDARD_SALES_HOURS = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday"], label: "Mon – Thu", open: "09:00", close: "20:00" },
  { days: ["Friday"], label: "Friday", open: "09:00", close: "18:00" },
  { days: ["Saturday"], label: "Saturday", open: "09:00", close: "17:00" },
];

export const CAMPUS_DEALERSHIPS: Dealership[] = [
  {
    id: "dlr_buick_gmc",
    slug: "buick-gmc",
    name: "Cronin Buick GMC of Perrysburg",
    shortName: "Buick GMC",
    divisionType: "franchise",
    brands: ["Buick", "GMC"],
    tagline: "Professional Grade Trucks, SUVs & Refined Buick Crossovers",
    description:
      "Authorized Buick and GMC franchise at Perrysburg Auto Mall carrying new Sierra 1500 & Heavy Duty pickups, Terrain, Acadia, Yukon, Buick Envista, Encore GX, Envision, Enclave, and GMC Commercial work trucks for Northwest Ohio drivers.",
    streetAddress: SITE_CONFIG.streetAddress,
    city: SITE_CONFIG.city,
    state: SITE_CONFIG.state,
    postalCode: SITE_CONFIG.postalCode,
    phone: "(419) 874-4331",
    latitude: SITE_CONFIG.latitude,
    longitude: SITE_CONFIG.longitude,
    websiteUrl: "https://www.buickgmcofperrysburg.com",
    crmAdfEmail: "leads-buickgmc@perrysburgautomall.ai",
    gbpUrl: "https://www.perrysburgautomall.com",
    hours: STANDARD_SALES_HOURS,
    accentColor: "#B91C1C",
  },
  {
    id: "dlr_volkswagen",
    slug: "volkswagen",
    name: "Volkswagen of Perrysburg",
    shortName: "Volkswagen",
    divisionType: "franchise",
    brands: ["Volkswagen"],
    tagline: "German-Engineered SUVs, Sedans & All-Electric ID.4",
    description:
      "Authorized Volkswagen dealership at Perrysburg Auto Mall featuring the 3-row Atlas, Atlas Cross Sport, Tiguan, Taos, Jetta, Golf GTI, and all-electric ID.4 with 4MOTION AWD options built for Toledo winters.",
    streetAddress: SITE_CONFIG.streetAddress,
    city: SITE_CONFIG.city,
    state: SITE_CONFIG.state,
    postalCode: SITE_CONFIG.postalCode,
    phone: "(419) 874-4331",
    latitude: SITE_CONFIG.latitude,
    longitude: SITE_CONFIG.longitude,
    websiteUrl: "https://www.perrysburgautomall.com/volkswagen",
    crmAdfEmail: "leads-vw@perrysburgautomall.ai",
    gbpUrl: "https://www.perrysburgautomall.com",
    hours: STANDARD_SALES_HOURS,
    accentColor: "#1D4ED8",
  },
  {
    id: "dlr_volvo",
    slug: "volvo",
    name: "Volvo Cars of Perrysburg",
    shortName: "Volvo",
    divisionType: "franchise",
    brands: ["Volvo"],
    tagline: "Scandinavian Luxury, Industry-Leading Safety & Electrified Recharge",
    description:
      "Authorized Volvo Cars retailer at Perrysburg Auto Mall offering mild-hybrid, plug-in hybrid (T8 Recharge), and fully electric Volvo XC90, XC60, XC40, EX40, EX30, and Cross Country models for Toledo and Perrysburg luxury shoppers.",
    streetAddress: SITE_CONFIG.streetAddress,
    city: SITE_CONFIG.city,
    state: SITE_CONFIG.state,
    postalCode: SITE_CONFIG.postalCode,
    phone: "(419) 874-4331",
    latitude: SITE_CONFIG.latitude,
    longitude: SITE_CONFIG.longitude,
    websiteUrl: "https://www.perrysburgautomall.com/volvo",
    crmAdfEmail: "leads-volvo@perrysburgautomall.ai",
    gbpUrl: "https://www.perrysburgautomall.com",
    hours: STANDARD_SALES_HOURS,
    accentColor: "#0F172A",
  },
  {
    id: "dlr_used_commercial",
    slug: "used-commercial",
    name: "Perrysburg Auto Mall Pre-Owned & Commercial",
    shortName: "Pre-Owned & Fleet",
    divisionType: "preowned_commercial",
    brands: ["Ford", "Chevrolet", "Toyota", "Honda", "Jeep", "Ram", "Subaru", "Mazda", "GMC", "Buick"],
    tagline: "Multi-Point Inspected Used Cars, Budget Values & Work Fleet Vans",
    description:
      "Unified pre-owned and commercial vehicle center at Perrysburg Auto Mall combining inspected all-makes trade-ins, budget vehicles under $25,000, AWD SUVs, 4WD pickup trucks, and commercial cargo vans across Wood and Lucas counties.",
    streetAddress: SITE_CONFIG.streetAddress,
    city: SITE_CONFIG.city,
    state: SITE_CONFIG.state,
    postalCode: SITE_CONFIG.postalCode,
    phone: "(419) 874-4331",
    latitude: SITE_CONFIG.latitude,
    longitude: SITE_CONFIG.longitude,
    websiteUrl: "https://www.perrysburgautomall.com/used-inventory",
    crmAdfEmail: "leads-preowned@perrysburgautomall.ai",
    gbpUrl: "https://www.perrysburgautomall.com",
    hours: STANDARD_SALES_HOURS,
    accentColor: "#047857",
  },
];

export const DEALERSHIP_BY_ID = new Map(
  CAMPUS_DEALERSHIPS.map((d) => [d.id, d])
);

export const DEALERSHIP_BY_SLUG = new Map(
  CAMPUS_DEALERSHIPS.map((d) => [d.slug, d])
);

export function getDealershipBySlug(slug: string): Dealership | undefined {
  return DEALERSHIP_BY_SLUG.get(slug);
}

export function getDealershipById(id: string): Dealership | undefined {
  return DEALERSHIP_BY_ID.get(id);
}
