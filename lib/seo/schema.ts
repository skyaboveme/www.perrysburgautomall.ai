import { CAMPUS_DEALERSHIPS, SITE_CONFIG } from "../dealerships";
import type {
  Dealership,
  VehicleFaq,
  VehicleWithDetails,
} from "../types";

export function buildCampusOrganizationGraph(baseUrl = SITE_CONFIG.domain) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AutoDealer",
        "@id": `${baseUrl}/#organization`,
        name: SITE_CONFIG.campusName,
        alternateName: SITE_CONFIG.name,
        logo: `${baseUrl}/images/perrysburg-auto-mall-logo.png`,
        image: `${baseUrl}/images/perrysburg-auto-mall-logo.png`,
        url: baseUrl,
        telephone: SITE_CONFIG.mainPhone,
        priceRange: "$$-$$$$",
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: SITE_CONFIG.trustSignals.ratingValue,
          reviewCount: SITE_CONFIG.trustSignals.reviewCount,
          bestRating: 5,
          worstRating: 1,
        },
        slogan: `Transparent $${SITE_CONFIG.trustSignals.docFeeDollars} Ohio Doc Fee · 4.7-Star Rated · Grade-A AI Pricing Transparency`,
        knowsAbout: [
          "Buick, GMC, Volkswagen, and Volvo New & Certified Pre-Owned Vehicles",
          "OEM-Certified Collision Repair & Volvo EV Body Shop",
          "24/7 Automated Service & Genuine OEM Parts",
          "Commercial Work Trucks, Cargo Vans & Section 179 Fleet Deductions",
          "Electric Vehicles & Plug-In Hybrids for Northwest Ohio Winters",
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE_CONFIG.streetAddress,
          addressLocality: SITE_CONFIG.city,
          addressRegion: SITE_CONFIG.state,
          postalCode: SITE_CONFIG.postalCode,
          addressCountry: "US",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: SITE_CONFIG.latitude,
          longitude: SITE_CONFIG.longitude,
        },
        areaServed: SITE_CONFIG.areaServed.map((area) => ({
          "@type": "Place",
          name: area,
        })),
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
            opens: "09:00",
            closes: "20:00",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Friday"],
            opens: "09:00",
            closes: "18:00",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Saturday"],
            opens: "09:00",
            closes: "17:00",
          },
        ],
        sameAs: [
          "https://www.perrysburgautomall.com",
          "https://www.buickgmcofperrysburg.com",
        ],
        subOrganization: [
          ...CAMPUS_DEALERSHIPS.map((d) => ({
            "@type": "AutoDealer",
            "@id": `${baseUrl}/dealerships/${d.slug}#dealer`,
            name: d.name,
            url: `${baseUrl}/dealerships/${d.slug}`,
            telephone: d.phone,
            sameAs: d.websiteUrl,
          })),
          {
            "@type": "AutoRepair",
            "@id": `${baseUrl}/service-parts#service`,
            name: "Perrysburg Auto Mall Factory Service & OEM Parts Center",
            url: `${baseUrl}/service-parts`,
            telephone: SITE_CONFIG.mainPhone,
          },
          {
            "@type": "AutoBodyShop",
            "@id": `${baseUrl}/collision#collision`,
            name: "Perrysburg Auto Mall OEM-Certified Collision & EV Body Shop",
            url: `${baseUrl}/collision`,
            telephone: SITE_CONFIG.mainPhone,
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE_CONFIG.name,
        publisher: { "@id": `${baseUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${baseUrl}/inventory?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function buildDealershipJsonLd(
  dealership: Dealership,
  vehicleCount: number,
  baseUrl = SITE_CONFIG.domain
) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${baseUrl}/dealerships/${dealership.slug}#dealer`,
    name: dealership.name,
    description: dealership.description,
    url: `${baseUrl}/dealerships/${dealership.slug}`,
    telephone: dealership.phone,
    sameAs: [dealership.websiteUrl, ...(dealership.gbpUrl ? [dealership.gbpUrl] : [])],
    parentOrganization: {
      "@id": `${baseUrl}/#organization`,
      "@type": "AutoDealer",
      name: SITE_CONFIG.campusName,
    },
    brand: dealership.brands.map((b) => ({ "@type": "Brand", name: b })),
    address: {
      "@type": "PostalAddress",
      streetAddress: dealership.streetAddress,
      addressLocality: dealership.city,
      addressRegion: dealership.state,
      postalCode: dealership.postalCode,
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: dealership.latitude,
      longitude: dealership.longitude,
    },
    areaServed: SITE_CONFIG.areaServed,
    openingHoursSpecification: dealership.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.open,
      closes: h.close,
    })),
    numberOfItems: vehicleCount,
  };
}

export function buildVehicleJsonLd(
  vehicle: VehicleWithDetails,
  baseUrl = SITE_CONFIG.domain
) {
  const url = `${baseUrl}/vehicles/${vehicle.slug}`;
  const itemCondition =
    vehicle.condition === "new"
      ? "https://schema.org/NewCondition"
      : "https://schema.org/UsedCondition";

  const availability =
    vehicle.status === "active"
      ? "https://schema.org/InStock"
      : "https://schema.org/SoldOut";

  const driveMap: Record<string, string> = {
    AWD: "https://schema.org/AllWheelDriveConfiguration",
    "4WD": "https://schema.org/FourWheelDriveConfiguration",
    FWD: "https://schema.org/FrontWheelDriveConfiguration",
    RWD: "https://schema.org/RearWheelDriveConfiguration",
  };

  const carNode: Record<string, unknown> = {
    "@type": ["Car", "Vehicle"],
    "@id": `${url}#vehicle`,
    name: `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`,
    description: vehicle.aiContent.editorialSummary,
    url,
    image: vehicle.media.map((m) =>
      m.sourceUrl.startsWith("http") ? m.sourceUrl : `${baseUrl}${m.sourceUrl}`
    ),
    vehicleIdentificationNumber: vehicle.vin,
    sku: vehicle.stockNumber,
    brand: {
      "@type": "Brand",
      name: vehicle.make,
    },
    manufacturer: {
      "@type": "Organization",
      name: vehicle.make,
    },
    model: vehicle.model,
    vehicleConfiguration: vehicle.trim,
    modelDate: String(vehicle.year),
    vehicleModelDate: String(vehicle.year),
    bodyType: vehicle.bodyStyle,
    color: vehicle.exteriorColor,
    vehicleInteriorColor: vehicle.interiorColor,
    vehicleSeatingCapacity: vehicle.seatingCapacity,
    vehicleTransmission: vehicle.transmission,
    fuelType: vehicle.fuelType,
    driveWheelConfiguration:
      driveMap[vehicle.drivetrain] ?? vehicle.drivetrain,
    vehicleEngine: {
      "@type": "EngineSpecification",
      name: vehicle.engine,
      fuelType: vehicle.fuelType,
    },
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: vehicle.mileage,
      unitCode: "SMI",
    },
    itemCondition,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: Math.round(vehicle.salePriceCents / 100),
      availability,
      itemCondition,
      priceSpecification: [
        {
          "@type": "UnitPriceSpecification",
          price: Math.round(vehicle.salePriceCents / 100),
          priceCurrency: "USD",
          name: "Transparent Campus Sale Price",
        },
        {
          "@type": "UnitPriceSpecification",
          price: SITE_CONFIG.trustSignals.docFeeDollars,
          priceCurrency: "USD",
          name: "Transparent Ohio Documentary Service Fee",
        },
      ],
      seller: {
        "@type": "AutoDealer",
        "@id": `${baseUrl}/dealerships/${vehicle.dealership.slug}#dealer`,
        name: vehicle.dealership.name,
        telephone: vehicle.dealership.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: vehicle.dealership.streetAddress,
          addressLocality: vehicle.dealership.city,
          addressRegion: vehicle.dealership.state,
          postalCode: vehicle.dealership.postalCode,
          addressCountry: "US",
        },
      },
    },
  };

  if (vehicle.mpgCity && vehicle.mpgHwy) {
    carNode.fuelEfficiency = [
      {
        "@type": "QuantitativeValue",
        value: vehicle.mpgCity,
        unitText: "MPG city",
      },
      {
        "@type": "QuantitativeValue",
        value: vehicle.mpgHwy,
        unitText: "MPG highway",
      },
    ];
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      carNode,
      buildFaqJsonLdNode(vehicle.aiContent.faqs),
      buildBreadcrumbJsonLdNode([
        { name: "Home", url: baseUrl },
        { name: "Inventory", url: `${baseUrl}/inventory` },
        {
          name: vehicle.dealership.shortName,
          url: `${baseUrl}/dealerships/${vehicle.dealership.slug}`,
        },
        {
          name: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
          url,
        },
      ]),
    ],
  };
}

export function buildItemListJsonLd(
  name: string,
  vehicles: VehicleWithDetails[],
  baseUrl = SITE_CONFIG.domain
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: vehicles.length,
    itemListElement: vehicles.slice(0, 24).map((v, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${baseUrl}/vehicles/${v.slug}`,
      name: `${v.year} ${v.make} ${v.model} ${v.trim}`,
      item: {
        "@type": "Car",
        name: `${v.year} ${v.make} ${v.model} ${v.trim}`,
        vehicleIdentificationNumber: v.vin,
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: Math.round(v.salePriceCents / 100),
          availability: "https://schema.org/InStock",
        },
      },
    })),
  };
}

export function buildFaqJsonLdNode(faqs: VehicleFaq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLdNode(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
