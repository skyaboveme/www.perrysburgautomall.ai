import { formatDollars } from "../ai/enrichment";
import type { VehicleWithDetails } from "../types";

function escapeSvg(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSilhouettePath(bodyStyle: string): string {
  switch (bodyStyle) {
    case "Truck":
      return "M130,305 L165,245 L255,230 L345,172 L525,172 L555,228 L760,228 L785,255 L785,305 L735,305 A44,44 0 0,0 647,305 L313,305 A44,44 0 0,0 225,305 Z";
    case "Commercial Van":
      return "M145,305 L165,220 L235,155 L745,155 L775,180 L780,305 L730,305 A42,42 0 0,0 646,305 L304,305 A42,42 0 0,0 220,305 Z";
    case "Sedan":
      return "M125,305 L160,252 L285,232 L385,182 L575,182 L665,232 L765,252 L785,288 L775,305 L725,305 A40,40 0 0,0 645,305 L305,305 A40,40 0 0,0 225,305 Z";
    case "Hatchback":
      return "M145,305 L175,248 L295,232 L390,180 L615,180 L710,238 L760,262 L765,305 L715,305 A40,40 0 0,0 635,305 L315,305 A40,40 0 0,0 235,305 Z";
    case "Wagon":
      return "M130,305 L165,246 L290,228 L385,178 L675,178 L755,240 L775,275 L770,305 L720,305 A40,40 0 0,0 640,305 L310,305 A40,40 0 0,0 230,305 Z";
    case "SUV":
    default:
      return "M135,305 L165,242 L275,226 L365,168 L665,168 L745,226 L775,260 L775,305 L725,305 A44,44 0 0,0 637,305 L313,305 A44,44 0 0,0 225,305 Z";
  }
}

function getWindowPath(bodyStyle: string): string {
  switch (bodyStyle) {
    case "Truck":
      return "M358,184 L516,184 L536,226 L295,226 Z";
    case "Commercial Van":
      return "M248,172 L365,172 L365,226 L198,226 Z";
    case "Sedan":
      return "M395,194 L562,194 L635,232 L322,232 Z";
    default:
      return "M374,182 L652,182 L712,226 L308,226 Z";
  }
}

export function renderVehicleStudioSvg(
  vehicle: VehicleWithDetails,
  angle = "exterior-front"
): string {
  const paint = vehicle.exteriorHex || "#334155";
  const isLightPaint =
    paint.toLowerCase() === "#f8fafc" ||
    paint.toLowerCase() === "#f1f5f9" ||
    paint.toLowerCase() === "#cbd5e1";

  const strokeColor = isLightPaint ? "#94A3B8" : "#E2E8F0";
  const conditionText =
    vehicle.condition === "new"
      ? "NEW"
      : vehicle.condition === "cpo"
      ? "CERTIFIED PRE-OWNED"
      : "PRE-OWNED";

  const angleLabel =
    angle === "interior-cabin"
      ? `INTERIOR · ${vehicle.interiorColor.toUpperCase()}`
      : angle === "exterior-side"
      ? `PROFILE · ${vehicle.bodyStyle.toUpperCase()} · ${vehicle.drivetrain}`
      : `${vehicle.exteriorColor.toUpperCase()} · ${vehicle.drivetrain}`;

  const bodyPath = getSilhouettePath(vehicle.bodyStyle);
  const windowPath = getWindowPath(vehicle.bodyStyle);
  const priceStr = formatDollars(vehicle.salePriceCents);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 520" width="920" height="520" role="img" aria-label="${escapeSvg(
    `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`
  )}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B1220"/>
      <stop offset="55%" stop-color="#132038"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <radialGradient id="spot" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22"/>
      <stop offset="65%" stop-color="#1E293B" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#0B1220" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E293B" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#090F1C" stop-opacity="1"/>
    </linearGradient>
    <linearGradient id="paintGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${escapeSvg(paint)}"/>
      <stop offset="100%" stop-color="${escapeSvg(paint)}" stop-opacity="0.82"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>

  <rect width="920" height="520" fill="url(#bg)"/>
  <rect width="920" height="520" fill="url(#spot)"/>

  <!-- Subtle architectural studio grid -->
  <g stroke="#334155" stroke-opacity="0.22" stroke-width="1">
    <line x1="0" y1="340" x2="920" y2="340"/>
    <line x1="460" y1="0" x2="460" y2="340"/>
  </g>
  <rect x="0" y="340" width="920" height="180" fill="url(#floor)"/>

  <!-- Top left franchise badge -->
  <rect x="34" y="28" width="12" height="32" rx="4" fill="${escapeSvg(vehicle.dealership.accentColor)}"/>
  <text x="58" y="42" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1.6">${escapeSvg(
    conditionText
  )} · ${escapeSvg(vehicle.dealership.shortName.toUpperCase())}</text>
  <text x="58" y="62" fill="#F8FAFC" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="700">${escapeSvg(
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`
  )}</text>

  <!-- Top right price & stock pill -->
  <rect x="706" y="26" width="180" height="52" rx="12" fill="#0F172A" fill-opacity="0.82" stroke="#334155"/>
  <text x="796" y="50" text-anchor="middle" fill="#38BDF8" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="800">${escapeSvg(
    priceStr
  )}</text>
  <text x="796" y="67" text-anchor="middle" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">STK #${escapeSvg(
    vehicle.stockNumber
  )}</text>

  <!-- Floor shadow -->
  <ellipse cx="460" cy="348" rx="340" ry="22" fill="#020617" fill-opacity="0.82"/>

  ${
    angle === "interior-cabin"
      ? `
  <!-- Stylized luxury interior dashboard preview -->
  <rect x="170" y="135" width="580" height="215" rx="26" fill="#1E293B" stroke="#475569" stroke-width="2"/>
  <rect x="215" y="168" width="210" height="92" rx="14" fill="#090F1C" stroke="#38BDF8" stroke-opacity="0.55" stroke-width="1.5"/>
  <text x="320" y="206" text-anchor="middle" fill="#38BDF8" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="700">DIGITAL COCKPIT</text>
  <text x="320" y="228" text-anchor="middle" fill="#E2E8F0" font-family="Inter, system-ui, sans-serif" font-size="12">${escapeSvg(
    vehicle.seatingCapacity + "-Passenger Cabin"
  )}</text>
  <circle cx="595" cy="235" r="64" fill="none" stroke="#64748B" stroke-width="14"/>
  <circle cx="595" cy="235" r="20" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
  <line x1="538" y1="235" x2="652" y2="235" stroke="#64748B" stroke-width="10"/>
  <line x1="595" y1="235" x2="595" y2="296" stroke="#64748B" stroke-width="10"/>
  <text x="460" y="325" text-anchor="middle" fill="#CBD5E1" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="600">${escapeSvg(
    vehicle.interiorColor
  )}</text>
  `
      : `
  <!-- Vehicle body silhouette in verified exterior paint hex -->
  <g transform="translate(0, 12)">
    <path d="${bodyPath}" fill="url(#paintGrad)" stroke="${strokeColor}" stroke-opacity="0.65" stroke-width="2.5"/>
    <path d="${windowPath}" fill="url(#glass)" stroke="#94A3B8" stroke-opacity="0.35" stroke-width="1.5"/>
    <!-- Headlight & taillight accents -->
    <rect x="148" y="256" width="28" height="10" rx="4" fill="#E0F2FE"/>
    <rect x="748" y="254" width="24" height="10" rx="4" fill="#EF4444"/>
    <!-- Wheels -->
    <circle cx="269" cy="306" r="40" fill="#0F172A" stroke="#64748B" stroke-width="4"/>
    <circle cx="269" cy="306" r="22" fill="#334155" stroke="#CBD5E1" stroke-width="2"/>
    <circle cx="269" cy="306" r="7" fill="#E2E8F0"/>
    <circle cx="688" cy="306" r="40" fill="#0F172A" stroke="#64748B" stroke-width="4"/>
    <circle cx="688" cy="306" r="22" fill="#334155" stroke="#CBD5E1" stroke-width="2"/>
    <circle cx="688" cy="306" r="7" fill="#E2E8F0"/>
  </g>
  `
  }

  <!-- Bottom spec bar -->
  <rect x="34" y="424" width="852" height="66" rx="14" fill="#0F172A" fill-opacity="0.88" stroke="#1E293B"/>
  <circle cx="62" cy="457" r="10" fill="${escapeSvg(paint)}" stroke="#94A3B8" stroke-width="1.5"/>
  <text x="84" y="452" fill="#F8FAFC" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">${escapeSvg(
    vehicle.trim
  )}</text>
  <text x="84" y="472" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="0.8">${escapeSvg(
    angleLabel
  )}</text>

  <text x="862" y="452" text-anchor="end" fill="#E2E8F0" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="700">${escapeSvg(
    vehicle.engine
  )}</text>
  <text x="862" y="472" text-anchor="end" fill="#64748B" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">PERRYSBURGAUTOMALL.AI · PERRYSBURG, OH</text>
</svg>`;
}
