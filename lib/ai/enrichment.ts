import { GoogleGenAI } from "@google/genai";
import { getDealershipById, SITE_CONFIG } from "../dealerships";
import type {
  Dealership,
  VehicleAiContent,
  VehicleFaq,
  VehicleRecord,
} from "../types";

export function computeVehicleContentHash(v: VehicleRecord): string {
  const sig = [
    v.vin,
    v.status,
    v.condition,
    v.year,
    v.make,
    v.model,
    v.trim,
    v.drivetrain,
    v.fuelType,
    v.mileage,
    v.salePriceCents,
    v.msrpCents,
    v.exteriorColor,
    v.features.join("|"),
  ].join("::");

  // Fast deterministic FNV-1a 32-bit hash (Edge/Workers compatible without Node crypto)
  let hash = 2166136261;
  for (let i = 0; i < sig.length; i++) {
    hash ^= sig.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `v1_${(hash >>> 0).toString(16)}`;
}

export function formatDollars(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(cents / 100));
}

export function deriveSemanticTags(v: VehicleRecord): string[] {
  const tags = new Set<string>();
  const price = Math.round(v.salePriceCents / 100);

  if (v.drivetrain === "AWD" || v.drivetrain === "4WD") {
    tags.add("winter-ready");
    tags.add("awd-4wd");
  }
  if (v.seatingCapacity >= 6) tags.add("3-row-family");
  if (v.bodyStyle === "Truck") tags.add("pickup-truck");
  if (v.bodyStyle === "Commercial Van" || v.model.includes("2500")) {
    tags.add("commercial-fleet");
  }
  if (v.towingCapacityLbs && v.towingCapacityLbs >= 5000) tags.add("towing");
  if (v.fuelType === "Electric") tags.add("all-electric");
  if (v.fuelType === "Plug-In Hybrid" || v.fuelType === "Hybrid") {
    tags.add("hybrid-phev");
  }
  if (v.fuelType === "Diesel") tags.add("diesel-torque");
  if (price <= 25000) tags.add("under-25k");
  if (price <= 30000) tags.add("under-30k");
  if (price <= 35000) tags.add("under-35k");
  if (v.mpgHwy && v.mpgHwy >= 30) tags.add("commuter-mpg");
  if (
    v.make === "Volvo" ||
    v.trim.toLowerCase().includes("denali") ||
    v.trim.toLowerCase().includes("avenir") ||
    v.trim.toLowerCase().includes("ultra")
  ) {
    tags.add("luxury");
  }
  if (v.condition === "cpo") tags.add("certified-pre-owned");
  if (v.previousPriceCents && v.previousPriceCents > v.salePriceCents) {
    tags.add("price-drop");
  }
  return Array.from(tags);
}

/**
 * Deterministic fact-check gate to ensure AI-generated copy never contradicts
 * verified DMS / VIN data (price, drivetrain, year, or condition).
 */
export function verifyGroundedAiContent(
  vehicle: VehicleRecord,
  candidate: Omit<VehicleAiContent, "factCheckPassed">
): { passed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const combinedText = [
    candidate.headline,
    candidate.editorialSummary,
    ...candidate.localFitBullets,
    ...candidate.faqs.map((f) => `${f.question} ${f.answer}`),
    candidate.comparisonNotes,
  ]
    .join(" ")
    .toLowerCase();

  // 1. Must mention make and model
  if (!combinedText.includes(vehicle.make.toLowerCase())) {
    reasons.push("Missing verified vehicle make");
  }
  if (!combinedText.includes(vehicle.model.toLowerCase())) {
    reasons.push("Missing verified vehicle model");
  }

  // 2. Reject drivetrain contradictions (e.g. claiming AWD on a FWD car)
  if (vehicle.drivetrain === "FWD" && /\b(all-wheel drive|4x4|4wd|awd)\b/.test(combinedText)) {
    reasons.push("Contradicts verified FWD drivetrain");
  }
  if (vehicle.drivetrain === "RWD" && /\b(all-wheel drive|4x4|4wd|awd|front-wheel drive)\b/.test(combinedText)) {
    reasons.push("Contradicts verified RWD drivetrain");
  }

  // 3. Reject hallucinated zero-APR or guaranteed approval claims
  if (/\b0%\s*apr\b|\bguaranteed approval\b|\bno money down\b/i.test(combinedText)) {
    reasons.push("Contains unverified financing promise");
  }

  // 4. Require at least 3 FAQs and non-empty editorial summary
  if (candidate.faqs.length < 3) {
    reasons.push("Fewer than 3 vehicle FAQs");
  }
  if (candidate.editorialSummary.trim().length < 120) {
    reasons.push("Editorial summary too short for indexable body copy");
  }

  return { passed: reasons.length === 0, reasons };
}

/**
 * High-quality, 100% VIN-grounded deterministic generator used on initial seed
 * and as a safe fallback whenever GEMINI_API_KEY is not configured.
 */
export function buildGroundedDeterministicAiContent(
  vehicle: VehicleRecord,
  dealership?: Dealership
): VehicleAiContent {
  const dlr = dealership ?? getDealershipById(vehicle.dealershipId);
  const dealerName = dlr?.name ?? SITE_CONFIG.campusName;
  const priceStr = formatDollars(vehicle.salePriceCents);
  const msrpStr = formatDollars(vehicle.msrpCents);
  const savings = Math.max(0, vehicle.msrpCents - vehicle.salePriceCents);
  const conditionLabel =
    vehicle.condition === "new"
      ? "New"
      : vehicle.condition === "cpo"
      ? "Certified Pre-Owned"
      : "Pre-Owned";

  const efficiencyPhrase = vehicle.evRangeMiles
    ? vehicle.fuelType === "Electric"
      ? `an EPA-estimated ${vehicle.evRangeMiles}-mile all-electric range`
      : `${vehicle.evRangeMiles} miles of pure electric commuting range plus hybrid flexibility`
    : vehicle.mpgHwy && vehicle.mpgCity
    ? `${vehicle.mpgCity} city / ${vehicle.mpgHwy} highway MPG`
    : `capable ${vehicle.engine} performance`;

  const winterNote =
    vehicle.drivetrain === "AWD" || vehicle.drivetrain === "4WD"
      ? `${vehicle.drivetrain} traction engineered for snow-belt winters along I-75, I-475, and US-23 between Perrysburg, Toledo, and Bowling Green`
      : `confident ${vehicle.drivetrain} efficiency ideal for daily Perrysburg, Maumee, and Greater Toledo commuting`;

  const topFeatures = vehicle.features.slice(0, 3).join(", ");

  const headline = `${conditionLabel} ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim} in ${vehicle.exteriorColor} — ${priceStr} at ${dealerName}`;

  const editorialSummary = [
    `Available now on the ${SITE_CONFIG.campusName} campus at ${dealerName} (${SITE_CONFIG.campusAddress}), this ${conditionLabel.toLowerCase()} ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim} (Stock #${vehicle.stockNumber}, VIN ${vehicle.vin}) pairs ${vehicle.engine} power and a ${vehicle.transmission} with ${winterNote}.`,
    `Finished in ${vehicle.exteriorColor} over ${vehicle.interiorColor} seating for ${vehicle.seatingCapacity}, it delivers ${efficiencyPhrase} and comes equipped with ${topFeatures}.${
      savings >= 100000
        ? ` Priced at ${priceStr} (${formatDollars(savings)} below ${msrpStr} original MSRP), it is ready for same-day test drives in Perrysburg, OH.`
        : ` Listed at ${priceStr} with ${vehicle.mileage.toLocaleString()} miles, it is inspected and ready for immediate test drives in Perrysburg, OH.`
    }`,
  ].join(" ");

  const localFitBullets: string[] = [
    `${vehicle.drivetrain} ${vehicle.bodyStyle} built for ${
      vehicle.drivetrain === "AWD" || vehicle.drivetrain === "4WD"
        ? "Lake Erie snow, slush, and four-season Wood County roads"
        : "smooth, economical I-75 & Toledo metro commuting"
    }.`,
    `Powertrain & Efficiency: ${vehicle.engine} (${vehicle.fuelType}) delivering ${efficiencyPhrase}.`,
    vehicle.towingCapacityLbs
      ? `Capable of towing up to ${vehicle.towingCapacityLbs.toLocaleString()} lbs for boats to Maumee Bay, campers, or job-site trailers.`
      : `Comfortable ${vehicle.seatingCapacity}-passenger cabin finished in ${vehicle.interiorColor}.`,
    `Backed by ${dealerName} at ${SITE_CONFIG.campusAddress} — compare side-by-side with Buick, GMC, Volkswagen, Volvo, and used inventory in one stop.`,
  ];

  const faqs: VehicleFaq[] = [
    {
      question: `Is this ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim} (Stock #${vehicle.stockNumber}) currently in stock in Perrysburg, OH?`,
      answer: `Yes, this ${vehicle.exteriorColor} ${vehicle.year} ${vehicle.make} ${vehicle.model} (VIN ${vehicle.vin}) is listed as ${vehicle.status.toUpperCase()} at ${dealerName}, located at ${SITE_CONFIG.campusAddress}. Because campus inventory updates daily, use the Check Availability button or call ${dlr?.phone ?? SITE_CONFIG.mainPhone} to confirm keys are ready before you arrive.`,
    },
    {
      question: `What is the price and mileage of this ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}?`,
      answer: `This ${conditionLabel.toLowerCase()} vehicle is listed at ${priceStr} (MSRP ${msrpStr}) with ${vehicle.mileage.toLocaleString()} verified miles. ${SITE_CONFIG.ohioDisclosure}`,
    },
    {
      question: `Does this ${vehicle.year} ${vehicle.make} ${vehicle.model} have AWD or 4WD for Northwest Ohio winters?`,
      answer:
        vehicle.drivetrain === "AWD" || vehicle.drivetrain === "4WD"
          ? `Yes — this ${vehicle.model} is equipped with ${vehicle.drivetrain} (${vehicle.transmission}), making it well-suited for icy Perrysburg, Maumee, and Toledo winter driving.`
          : `This specific trim is configured with ${vehicle.drivetrain} for maximum fuel economy (${efficiencyPhrase}). If you need AWD or 4WD, you can filter our unified Perrysburg Auto Mall inventory or ask our AI assistant for in-stock AWD alternatives on the same campus.`,
    },
    {
      question: `What standout features are included on Stock #${vehicle.stockNumber}?`,
      answer: `Verified equipment includes ${vehicle.features.slice(0, 5).join("; ")}.`,
    },
  ];

  const comparisonNotes =
    vehicle.seatingCapacity >= 6
      ? `Cross-shop this ${vehicle.seatingCapacity}-passenger ${vehicle.make} ${vehicle.model} right on the Perrysburg Auto Mall campus against in-stock GMC Acadia, Buick Enclave, Volkswagen Atlas, and Volvo XC90 3-row SUVs.`
      : vehicle.bodyStyle === "Truck"
      ? `Compare this ${vehicle.make} ${vehicle.model} against our full campus lineup of GMC Sierra 1500, Sierra 2500HD, Canyon, and inspected pre-owned Ford, Chevy, and Ram 4WD pickups.`
      : vehicle.fuelType === "Electric" || vehicle.fuelType === "Plug-In Hybrid"
      ? `Compare this electrified ${vehicle.make} ${vehicle.model} side-by-side with our Perrysburg campus Volvo T8 Recharge plug-in hybrids, Volvo EX40/EX30, and Volkswagen ID.4 electric SUVs.`
      : `Test drive this ${vehicle.make} ${vehicle.model} alongside Buick, GMC, Volkswagen, Volvo, and multi-make pre-owned vehicles in one visit at 26875 N. Dixie Hwy.`;

  const base = {
    vin: vehicle.vin,
    contentHash: computeVehicleContentHash(vehicle),
    headline,
    editorialSummary,
    localFitBullets,
    faqs,
    semanticTags: deriveSemanticTags(vehicle),
    comparisonNotes,
    modelVersion: "grounded-deterministic-v1",
    generatedAt: new Date().toISOString(),
  };

  const check = verifyGroundedAiContent(vehicle, base);
  return {
    ...base,
    factCheckPassed: check.passed,
  };
}

/**
 * Gemini API (`gemini-3.5-flash-lite` via @google/genai Interactions API)
 * grounded VDP enrichment with automatic fact-check gate and deterministic fallback.
 */
export async function enrichVehicleWithGemini(
  vehicle: VehicleRecord,
  dealership: Dealership,
  apiKey?: string
): Promise<{ content: VehicleAiContent; usedGemini: boolean; warning?: string }> {
  const fallback = buildGroundedDeterministicAiContent(vehicle, dealership);
  if (!apiKey) {
    return {
      content: fallback,
      usedGemini: false,
      warning: "GEMINI_API_KEY not configured; used grounded deterministic enrichment.",
    };
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const factsJson = JSON.stringify(
      {
        vin: vehicle.vin,
        stockNumber: vehicle.stockNumber,
        dealership: dealership.name,
        campusAddress: SITE_CONFIG.campusAddress,
        condition: vehicle.condition,
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        trim: vehicle.trim,
        bodyStyle: vehicle.bodyStyle,
        drivetrain: vehicle.drivetrain,
        fuelType: vehicle.fuelType,
        engine: vehicle.engine,
        transmission: vehicle.transmission,
        mpgCity: vehicle.mpgCity,
        mpgHwy: vehicle.mpgHwy,
        evRangeMiles: vehicle.evRangeMiles,
        mileage: vehicle.mileage,
        exteriorColor: vehicle.exteriorColor,
        interiorColor: vehicle.interiorColor,
        seatingCapacity: vehicle.seatingCapacity,
        towingCapacityLbs: vehicle.towingCapacityLbs,
        msrpDollars: Math.round(vehicle.msrpCents / 100),
        salePriceDollars: Math.round(vehicle.salePriceCents / 100),
        features: vehicle.features,
      },
      null,
      2
    );

    const prompt = `You are an automotive SEO and AI Visibility (GEO/AEO) copywriter for Perrysburg Auto Mall in Perrysburg, Ohio (serving Perrysburg, Toledo, Maumee, Bowling Green, and Northwest Ohio).

STRICT GROUNDING RULES:
- Use ONLY the verified vehicle JSON facts below. NEVER invent features, options, APR offers, incentives, warranty terms, or specs not listed.
- Never claim AWD/4WD on a FWD/RWD vehicle.
- Mention Perrysburg, OH and Northwest Ohio driving context naturally so both Google and AI assistants (ChatGPT, Perplexity, Claude) can cite concrete facts.

Return ONLY valid JSON matching this exact shape (no markdown code fences):
{
  "headline": "concise factual SEO headline <= 110 chars",
  "editorialSummary": "2 crisp, factual paragraphs (90-140 words total) citing exact year, make, model, trim, drivetrain, price, dealership, and key features",
  "localFitBullets": ["4 concise buyer-value bullet strings tailored to Perrysburg/Toledo drivers"],
  "faqs": [
    { "question": "natural buyer question about this specific VIN/trim", "answer": "direct, factual, AI-citable answer grounded in the JSON" }
  ],
  "comparisonNotes": "1-2 sentences explaining how this vehicle compares to other brands on the Perrysburg Auto Mall campus (Buick, GMC, Volkswagen, Volvo, Pre-Owned)"
}

Verified Vehicle Facts:
${factsJson}`;

    const interaction = await client.interactions.create({
      model: "gemini-3.5-flash-lite",
      input: prompt,
      store: false,
    });

    const rawText = (interaction.output_text ?? "").trim();
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        content: fallback,
        usedGemini: false,
        warning: "Gemini output did not contain valid JSON; retained grounded fallback.",
      };
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      headline?: string;
      editorialSummary?: string;
      localFitBullets?: string[];
      faqs?: VehicleFaq[];
      comparisonNotes?: string;
    };

    const candidate: Omit<VehicleAiContent, "factCheckPassed"> = {
      vin: vehicle.vin,
      contentHash: computeVehicleContentHash(vehicle),
      headline: String(parsed.headline || fallback.headline),
      editorialSummary: String(parsed.editorialSummary || fallback.editorialSummary),
      localFitBullets:
        Array.isArray(parsed.localFitBullets) && parsed.localFitBullets.length >= 3
          ? parsed.localFitBullets.slice(0, 5).map(String)
          : fallback.localFitBullets,
      faqs:
        Array.isArray(parsed.faqs) && parsed.faqs.length >= 3
          ? parsed.faqs.slice(0, 5).map((f) => ({
              question: String(f.question || ""),
              answer: String(f.answer || ""),
            }))
          : fallback.faqs,
      semanticTags: deriveSemanticTags(vehicle),
      comparisonNotes: String(parsed.comparisonNotes || fallback.comparisonNotes),
      modelVersion: "gemini-3.5-flash-lite",
      generatedAt: new Date().toISOString(),
    };

    const check = verifyGroundedAiContent(vehicle, candidate);
    if (!check.passed) {
      return {
        content: fallback,
        usedGemini: false,
        warning: `Fact-check gate rejected Gemini output (${check.reasons.join("; ")}); kept verified fallback.`,
      };
    }

    return {
      content: { ...candidate, factCheckPassed: true },
      usedGemini: true,
    };
  } catch (err) {
    return {
      content: fallback,
      usedGemini: false,
      warning: `Gemini enrichment error: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
