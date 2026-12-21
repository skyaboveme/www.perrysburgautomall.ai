import { GoogleGenAI } from "@google/genai";
import { getVehicleBySlugOrVin, searchInventory } from "../db/repository";
import { CAMPUS_DEALERSHIPS, SITE_CONFIG } from "../dealerships";
import { getWorkerEnv } from "../env";
import type { VehicleWithDetails } from "../types";
import { formatDollars } from "./enrichment";

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantVehicleCard {
  vin: string;
  slug: string;
  title: string;
  price: string;
  mileage: string;
  drivetrain: string;
  fuelType: string;
  dealershipName: string;
  dealershipSlug: string;
  stockNumber: string;
  imageUrl: string;
  condition: string;
  highlights: string[];
}

export interface AssistantResponse {
  reply: string;
  vehicles: AssistantVehicleCard[];
  suggestedPrompts: string[];
  modelUsed: string;
  paymentEstimate?: {
    vehicleTitle: string;
    priceDollars: number;
    downPaymentDollars: number;
    termMonths: number;
    aprPercent: number;
    estimatedMonthlyDollars: number;
  };
}

function toCard(v: VehicleWithDetails): AssistantVehicleCard {
  return {
    vin: v.vin,
    slug: v.slug,
    title: `${v.year} ${v.make} ${v.model} ${v.trim}`,
    price: formatDollars(v.salePriceCents),
    mileage: `${v.mileage.toLocaleString()} mi`,
    drivetrain: v.drivetrain,
    fuelType: v.fuelType,
    dealershipName: v.dealership.shortName,
    dealershipSlug: v.dealership.slug,
    stockNumber: v.stockNumber,
    imageUrl: v.media[0]?.sourceUrl ?? `/api/media/${v.vin}`,
    condition:
      v.condition === "new"
        ? "New"
        : v.condition === "cpo"
        ? "Certified"
        : "Pre-Owned",
    highlights: v.highlights.slice(0, 3),
  };
}

export function calculateMonthlyPayment(
  priceDollars: number,
  downPaymentDollars = Math.round(priceDollars * 0.1),
  termMonths = 60,
  aprPercent = 6.49
): number {
  const principal = Math.max(0, priceDollars - downPaymentDollars);
  const monthlyRate = aprPercent / 100 / 12;
  if (monthlyRate === 0) return Math.round(principal / termMonths);
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return Math.round((principal * (monthlyRate * factor)) / (factor - 1));
}

export async function runShoppingAssistant(input: {
  message: string;
  history?: AssistantMessage[];
  contextVin?: string;
}): Promise<AssistantResponse> {
  const env = await getWorkerEnv();
  const contextVehicle = input.contextVin
    ? await getVehicleBySlugOrVin(input.contextVin)
    : null;

  // Retrieve live grounded candidate vehicles from D1
  const searchRes = await searchInventory({
    q: input.message,
    limit: 6,
  });

  let candidates = searchRes.vehicles;
  if (candidates.length === 0) {
    // Broaden if overly specific query returned 0
    const fallbackRes = await searchInventory({ sort: "featured", limit: 4 });
    candidates = fallbackRes.vehicles;
  }

  if (
    contextVehicle &&
    !candidates.some((v) => v.vin === contextVehicle.vin)
  ) {
    candidates = [contextVehicle, ...candidates.slice(0, 4)];
  }

  // Payment estimate detection
  let paymentEstimate: AssistantResponse["paymentEstimate"];
  if (/\b(payment|monthly|finance|lease|per month)\b/i.test(input.message)) {
    const target = contextVehicle ?? candidates[0];
    if (target) {
      const priceDollars = Math.round(target.salePriceCents / 100);
      const downPaymentDollars = Math.round(priceDollars * 0.1);
      const termMonths = 60;
      const aprPercent = 6.49;
      paymentEstimate = {
        vehicleTitle: `${target.year} ${target.make} ${target.model} ${target.trim}`,
        priceDollars,
        downPaymentDollars,
        termMonths,
        aprPercent,
        estimatedMonthlyDollars: calculateMonthlyPayment(
          priceDollars,
          downPaymentDollars,
          termMonths,
          aprPercent
        ),
      };
    }
  }

  // If GEMINI_API_KEY is available, call Gemini 4 Hydrogen via @google/genai Interactions API
  if (env.GEMINI_API_KEY) {
    try {
      const client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      const groundedCatalog = candidates.map((v) => ({
        vin: v.vin,
        stockNumber: v.stockNumber,
        dealership: v.dealership.name,
        title: `${v.year} ${v.make} ${v.model} ${v.trim}`,
        condition: v.condition,
        price: formatDollars(v.salePriceCents),
        msrp: formatDollars(v.msrpCents),
        mileage: v.mileage,
        drivetrain: v.drivetrain,
        fuelType: v.fuelType,
        engine: v.engine,
        mpg: v.mpgCity && v.mpgHwy ? `${v.mpgCity}/${v.mpgHwy} MPG` : undefined,
        evRangeMiles: v.evRangeMiles,
        seating: v.seatingCapacity,
        towingLbs: v.towingCapacityLbs,
        exteriorColor: v.exteriorColor,
        features: v.features.slice(0, 5),
      }));

      const historyText = (input.history ?? [])
        .slice(-4)
        .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
        .join("\n");

      const systemPrompt = `You are the AI Vehicle Concierge for ${SITE_CONFIG.campusName} (${SITE_CONFIG.campusAddress}, Phone: ${SITE_CONFIG.mainPhone}), unifying ${CAMPUS_DEALERSHIPS.map((d) => d.name).join(", ")}.

STRICT GROUNDING RULES:
1. Recommend ONLY vehicles from the LIVE INVENTORY JSON below. Cite exact Stock #, price, drivetrain, and dealership name.
2. Never invent APR offers, incentives, or vehicles not in the list.
3. Keep answers crisp, helpful, and structured (2-4 short paragraphs or bullet points).
4. Offer to help schedule a back-to-back test drive on the Perrysburg campus or compare models.

${contextVehicle ? `SHOPPER IS CURRENTLY VIEWING: ${contextVehicle.year} ${contextVehicle.make} ${contextVehicle.model} ${contextVehicle.trim} (Stock #${contextVehicle.stockNumber}, ${formatDollars(contextVehicle.salePriceCents)}).` : ""}
${paymentEstimate ? `ESTIMATED PAYMENT CALCULATION (Illustrative only, 6.49% APR / 60 mo / 10% down, excludes tax/title/Ohio doc fee): $${paymentEstimate.estimatedMonthlyDollars}/mo for ${paymentEstimate.vehicleTitle}.` : ""}

LIVE INVENTORY MATCHES (from PerrysburgAutoMall.AI D1 database):
${JSON.stringify(groundedCatalog, null, 2)}

${historyText ? `RECENT CONVERSATION:\n${historyText}\n` : ""}
USER QUESTION: ${input.message}`;

      const interaction = await client.interactions.create({
        model: "gemini-4-hydrogen",
        input: systemPrompt,
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (replyText) {
        return {
          reply: replyText,
          vehicles: candidates.slice(0, 4).map(toCard),
          suggestedPrompts: buildFollowUpPrompts(candidates, contextVehicle),
          modelUsed: "gemini-4-hydrogen",
          paymentEstimate,
        };
      }
    } catch {
      // Gracefully fall back to grounded local assistant below
    }
  }

  // Deterministic grounded assistant response (zero hallucinations, live D1 data)
  const reply = buildGroundedFallbackReply(
    input.message,
    candidates,
    contextVehicle,
    paymentEstimate
  );

  return {
    reply,
    vehicles: candidates.slice(0, 4).map(toCard),
    suggestedPrompts: buildFollowUpPrompts(candidates, contextVehicle),
    modelUsed: env.GEMINI_API_KEY
      ? "grounded-fallback (gemini unavailable)"
      : "grounded-inventory-engine",
    paymentEstimate,
  };
}

function buildGroundedFallbackReply(
  query: string,
  candidates: VehicleWithDetails[],
  contextVehicle: VehicleWithDetails | null,
  paymentEstimate?: AssistantResponse["paymentEstimate"]
): string {
  const lower = query.toLowerCase();

  if (/\b(doc fee|fee|fees|transparent|rating|reviews|trust|hidden|add-?on)\b/.test(lower)) {
    const ts = SITE_CONFIG.trustSignals;
    return `**Perrysburg Auto Mall — Grade-${ts.transparencyGrade} Pricing Transparency:**\n\n• **Low $${ts.docFeeDollars} Ohio Doc Fee** (saving buyers ~$${ts.toledoAvgDocFeeDollars - ts.docFeeDollars} vs. Toledo-area dealers charging $${ts.toledoAvgDocFeeDollars}+)\n• **${ts.ratingValue}★ Verified Rating** across ${ts.reviewCount.toLocaleString()}+ local reviews\n• **$0 Mandatory Junk Add-Ons** on online prices\n\nVisit **/trust-transparency** for our full fee comparison or browse any vehicle below to see the exact pre-tax subtotal including the $${ts.docFeeDollars} doc fee.`;
  }

  if (/\b(service|oil change|brake|tire|alignment|recall|parts|maintenance|appointment)\b/.test(lower)) {
    return `You can book factory-certified service or reserve genuine GM, VW & Volvo OEM parts **24/7 with zero wait** at **/service-parts**:\n\n• **Full-Synthetic Oil & Inspection:** $79 (45 min Express Lane)\n• **4-Wheel Alignment & Rotation:** $139\n• **EV & Plug-In Hybrid High-Voltage Health Check:** $129\n• **Factory Warranty & Recalls:** $0\n\nService Hours: Mon–Fri 7:30 AM – 6:00 PM · Sat 8:00 AM – 2:00 PM at ${SITE_CONFIG.campusAddress}.`;
  }

  if (/\b(collision|body shop|accident|dent|bumper|insurance|adjuster|tow|crash)\b/.test(lower)) {
    return `**Perrysburg Auto Mall OEM-Certified Collision & EV Body Shop (/collision)** specializes in high-margin factory-certified repairs:\n\n• **Volvo Certified Collision Facility** & **EV/Aluminum High-Voltage Safe Bays**\n• **In-House ADAS Radar & Camera Calibration** (Super Cruise, Pilot Assist, IQ.DRIVE)\n• **B2B Insurance Adjuster Fast-Track (30-Min SLA)** & **24/7 Stranded Tow-In Intake (15-Min SLA)**\n\nSubmit a fast-track estimate or dispatch a tow at **/collision** or call ${SITE_CONFIG.mainPhone}.`;
  }

  if (/\b(section 179|tax|write-?off|commercial|fleet|upfit|contractor|gvwr)\b/.test(lower)) {
    return `Our **Commercial & Fleet Hub (/commercial-fleet)** carries Section 179-eligible (>6,000 lb GVWR) work trucks, 12-ft box vans, chassis cabs, and heavy SUVs right off I-75:\n\n• Instant **Section 179 Tax Write-Off Estimator** + Contractor Upfit Matrix (HVAC, Plumbing, Plow, Delivery)\n• Live stock includes GMC Sierra 2500HD/3500HD Duramax, GMC Savana 2500/3500, and AWD Ford Transit-250.\n\nExplore matching commercial trucks below or open **/commercial-fleet** to run your exact tax write-off estimate.`;
  }

  if (/\b(wholesale|aged|liquidation|buy bid|auction|dealer trade)\b/.test(lower)) {
    return `Licensed dealers, wholesalers, and sourcing desks can inspect our **55+ day aged pre-owned units** and submit automated cash buy-bids 24/7 at **/wholesale** (or via **GET /api/v1/wholesale** and **POST /api/wholesale/offers**) with instant floor-price decisioning.`;
  }

  if (/\b(hours|open|address|where|location|directions|phone)\b/.test(lower)) {
    return `**Perrysburg Auto Mall** is located at **${SITE_CONFIG.campusAddress}** (right off I-75 / US-20), unifying **Cronin Buick GMC**, **Volkswagen of Perrysburg**, **Volvo Cars of Perrysburg**, and our **Pre-Owned & Commercial Center** on one campus.\n\n• **Sales Hours:** Mon–Thu 9:00 AM – 8:00 PM · Fri 9:00 AM – 6:00 PM · Sat 9:00 AM – 5:00 PM\n• **Main Phone:** ${SITE_CONFIG.mainPhone}\n\nYou can test drive vehicles across multiple brands in a single visit. Ask me to narrow down vehicles by budget, AWD, 3-row seating, or EV/hybrid range!`;
  }

  if (paymentEstimate) {
    return `For the **${paymentEstimate.vehicleTitle}** listed at **$${paymentEstimate.priceDollars.toLocaleString()}**, an illustrative payment estimate is **~$${paymentEstimate.estimatedMonthlyDollars.toLocaleString()}/month** assuming **10% down ($${paymentEstimate.downPaymentDollars.toLocaleString()})**, **60 months**, and **6.49% APR** (excludes tax, title, license, and Ohio doc fee; subject to credit approval).\n\nWant to check live financing options or trade-in value? Open the vehicle below and click **Check Availability / Get E-Price** to route directly to the dealership team.`;
  }

  if (
    contextVehicle &&
    /\b(this|car|suv|truck|mpg|tow|winter|awd|mileage|warranty|compare)\b/.test(lower)
  ) {
    const v = contextVehicle;
    const eff = v.evRangeMiles
      ? `${v.evRangeMiles} miles EV range`
      : v.mpgCity && v.mpgHwy
      ? `${v.mpgCity} city / ${v.mpgHwy} hwy MPG`
      : v.engine;

    return `Here are the verified facts for this **${v.year} ${v.make} ${v.model} ${v.trim}** (Stock **#${v.stockNumber}** at **${v.dealership.name}**):\n\n• **Price & Mileage:** ${formatDollars(v.salePriceCents)} (MSRP ${formatDollars(v.msrpCents)}) · ${v.mileage.toLocaleString()} miles\n• **Powertrain & Winter Readiness:** ${v.drivetrain} · ${v.engine} (${eff})\n• **Highlights:** ${v.features.slice(0, 3).join(", ")}\n\n${v.aiContent.comparisonNotes} I've also pulled similar in-stock vehicles on campus below if you'd like to compare back-to-back.`;
  }

  if (candidates.length === 0) {
    return `I didn't find an exact match for "${query}", so try broadening your budget or body style. Our Perrysburg campus stocks Buick, GMC, Volkswagen, Volvo, and inspected multi-make pre-owned vehicles — ask for something like *"AWD SUVs under $35k"* or *"3-row family SUVs"*.`;
  }

  const lines = candidates.slice(0, 4).map((v) => {
    const metric = v.evRangeMiles
      ? `${v.evRangeMiles} mi EV range`
      : v.towingCapacityLbs && v.bodyStyle === "Truck"
      ? `${v.towingCapacityLbs.toLocaleString()} lb tow`
      : v.mpgHwy
      ? `${v.mpgHwy} hwy MPG`
      : `${v.mileage.toLocaleString()} mi`;
    return `• **${v.year} ${v.make} ${v.model} ${v.trim}** — **${formatDollars(v.salePriceCents)}** (${v.drivetrain}, ${metric}, Stock #${v.stockNumber} at ${v.dealership.shortName})`;
  });

  return `I searched live inventory across all four Perrysburg Auto Mall dealerships and found **${candidates.length} strong matches** for your request:\n\n${lines.join("\n")}\n\nClick any vehicle card below for full verified specs, FAQs, and instant availability — or ask me to compare any two side-by-side or estimate monthly payments.`;
}

function buildFollowUpPrompts(
  candidates: VehicleWithDetails[],
  contextVehicle: VehicleWithDetails | null
): string[] {
  if (contextVehicle) {
    return [
      `Estimate monthly payment on this ${contextVehicle.model}`,
      `How does this ${contextVehicle.model} handle Toledo winters?`,
      `Show me similar ${contextVehicle.bodyStyle}s under $40k`,
    ];
  }
  const hasTruck = candidates.some((v) => v.bodyStyle === "Truck");
  if (hasTruck) {
    return [
      "Compare Duramax diesel vs. V8 towing",
      "Show me used 4WD trucks under $42k",
      "What are Perrysburg Auto Mall's hours?",
    ];
  }
  return [
    "Compare GMC Acadia vs. VW Atlas for families",
    "Best AWD SUVs under $30k for Ohio snow",
    "Show me electric & plug-in hybrid SUVs",
  ];
}
