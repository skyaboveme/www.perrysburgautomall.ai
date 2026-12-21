import { SITE_CONFIG } from "../dealerships";
import type { Dealership, LeadType, VehicleWithDetails } from "../types";

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface AdfBuildInput {
  leadId: string;
  leadType: LeadType;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  preferredDate?: string;
  comments?: string;
  chatSummary?: string;
  dealership: Dealership;
  vehicle?: VehicleWithDetails | null;
  utm?: Record<string, string>;
}

/**
 * Generates an industry-standard ADF/XML 1.0 automotive CRM lead payload
 * compatible with VinSolutions, Elead, DealerSocket, and DriveCentric.
 */
export function buildAdfXmlPayload(input: AdfBuildInput): string {
  const nowIso = new Date().toISOString();
  const v = input.vehicle;

  const interestType =
    input.leadType === "trade_in"
      ? "trade-in"
      : input.leadType === "fleet"
      ? "buy"
      : "buy";

  const statusTag = v
    ? v.condition === "new"
      ? "new"
      : "used"
    : "used";

  const commentParts = [
    `Lead Type: ${input.leadType.toUpperCase()}`,
    input.preferredDate ? `Preferred Appointment: ${input.preferredDate}` : null,
    input.comments ? `Customer Message: ${input.comments}` : null,
    input.chatSummary ? `AI Concierge Summary: ${input.chatSummary}` : null,
    input.utm && Object.keys(input.utm).length > 0
      ? `Attribution UTM: ${JSON.stringify(input.utm)}`
      : null,
    `Routed CRM Email: ${input.dealership.crmAdfEmail}`,
  ].filter(Boolean);

  const vehicleBlock = v
    ? `    <vehicle interest="${interestType}" status="${statusTag}">
      <id sequence="1" source="VIN">${escapeXml(v.vin)}</id>
      <year>${v.year}</year>
      <make>${escapeXml(v.make)}</make>
      <model>${escapeXml(v.model)}</model>
      <vin>${escapeXml(v.vin)}</vin>
      <stock>${escapeXml(v.stockNumber)}</stock>
      <trim>${escapeXml(v.trim)}</trim>
      <odometer status="original" units="mi">${v.mileage}</odometer>
      <colorcombination>
        <interiorcolor>${escapeXml(v.interiorColor)}</interiorcolor>
        <exteriorcolor>${escapeXml(v.exteriorColor)}</exteriorcolor>
      </colorcombination>
      <price type="quote" currency="USD">${Math.round(v.salePriceCents / 100)}</price>
    </vehicle>`
    : `    <vehicle interest="${interestType}" status="used">
      <comments>General Perrysburg Auto Mall Campus Inquiry</comments>
    </vehicle>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<?adf version="1.0"?>
<adf>
  <prospect status="new">
    <id sequence="1" source="${escapeXml(SITE_CONFIG.shortName)}">${escapeXml(input.leadId)}</id>
    <requestdate>${nowIso}</requestdate>
${vehicleBlock}
    <customer>
      <contact>
        <name part="first">${escapeXml(input.firstName)}</name>
        <name part="last">${escapeXml(input.lastName)}</name>
        <email>${escapeXml(input.email)}</email>
        ${input.phone ? `<phone type="voice">${escapeXml(input.phone)}</phone>` : ""}
      </contact>
      <comments>${escapeXml(commentParts.join(" | "))}</comments>
    </customer>
    <vendor>
      <id source="perrysburgautomall.ai">${escapeXml(input.dealership.id)}</id>
      <vendorname>${escapeXml(input.dealership.name)}</vendorname>
      <url>${escapeXml(input.dealership.websiteUrl)}</url>
      <contact>
        <name part="full">${escapeXml(input.dealership.name)} Internet Sales</name>
        <email>${escapeXml(input.dealership.crmAdfEmail)}</email>
        <phone type="voice">${escapeXml(input.dealership.phone)}</phone>
        <address>
          <street line="1">${escapeXml(input.dealership.streetAddress)}</street>
          <city>${escapeXml(input.dealership.city)}</city>
          <regioncode>${escapeXml(input.dealership.state)}</regioncode>
          <postalcode>${escapeXml(input.dealership.postalCode)}</postalcode>
          <country>US</country>
        </address>
      </contact>
    </vendor>
    <provider>
      <name part="full">${escapeXml(SITE_CONFIG.name)}</name>
      <service>Unified AI Inventory &amp; Visibility Platform</service>
      <url>${escapeXml(SITE_CONFIG.domain)}</url>
    </provider>
  </prospect>
</adf>`;
}
