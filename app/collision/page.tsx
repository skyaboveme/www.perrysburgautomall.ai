import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Phone, ShieldCheck, Zap } from "lucide-react";
import { CollisionIntakeForm } from "@/components/CollisionIntakeForm";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG } from "@/lib/dealerships";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "OEM-Certified Collision & EV Body Shop in Perrysburg, OH | Volvo, GM, VW & Insurance Fast-Track",
  description:
    "Volvo Certified Collision Facility & EV/Aluminum high-voltage body shop in Perrysburg, OH. Direct insurance adjuster fast-track, ADAS calibration, and 24/7 tow-in intake.",
  alternates: { canonical: `${SITE_CONFIG.domain}/collision` },
};

const COLLISION_FAQS = [
  {
    question:
      "Is Perrysburg Auto Mall certified for Volvo and electric vehicle (EV) collision repair?",
    answer:
      "Yes. Our Perrysburg collision center holds factory OEM repair certifications including Volvo Certified Collision, GM/Buick/GMC, and Volkswagen standards—with dedicated high-voltage EV battery de-energization protocols, aluminum structural bays, and in-house ADAS radar/camera calibration.",
  },
  {
    question: "Can insurance adjusters fast-track claims and supplements online?",
    answer:
      "Yes. Local Toledo and Northwest Ohio adjusters can switch to the Insurance Adjuster tab on this page (or integrate with /api/collision-estimates) for priority 30-minute SLA triage, OEM procedure documentation, and direct-repair coordination.",
  },
  {
    question: "Do you work with all major Ohio auto insurance carriers?",
    answer:
      "Yes. Under Ohio law, you always have the right to choose an OEM-certified collision shop. We coordinate directly with State Farm, Progressive, Erie, Auto-Owners, Geico, Nationwide, Liberty Mutual, USAA, and Allstate.",
  },
];

export default function CollisionCenterPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AutoBodyShop",
              "@id": `${SITE_CONFIG.domain}/collision#collision`,
              name: "Perrysburg Auto Mall OEM-Certified Collision & EV Body Shop",
              description:
                "OEM-certified collision center specializing in Volvo, EV/Hybrid high-voltage safe body repair, aluminum structural repair, ADAS calibration, and B2B insurance adjuster fast-track in Perrysburg & Toledo, OH.",
              url: `${SITE_CONFIG.domain}/collision`,
              telephone: SITE_CONFIG.mainPhone,
              address: {
                "@type": "PostalAddress",
                streetAddress: SITE_CONFIG.streetAddress,
                addressLocality: SITE_CONFIG.city,
                addressRegion: SITE_CONFIG.state,
                postalCode: SITE_CONFIG.postalCode,
                addressCountry: "US",
              },
              areaServed: SITE_CONFIG.areaServed,
            },
            buildFaqJsonLdNode(COLLISION_FAQS),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: "OEM Collision Center",
                url: `${SITE_CONFIG.domain}/collision`,
              },
            ]),
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-sky-700">
          Home
        </Link>{" "}
        /{" "}
        <span className="font-semibold text-slate-800">
          B2B &amp; B2C OEM Collision Center
        </span>
      </nav>

      {/* Hero */}
      <header className="mt-4 rounded-3xl bg-slate-950 p-8 text-white shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
            Volvo &amp; EV High-Voltage Certified
          </span>
          <span className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/30">
            B2B Insurance Adjuster Fast-Track
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          OEM-Certified Collision &amp; EV Body Shop in Perrysburg, OH
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Protecting factory safety structures, EV battery warranties, and ADAS
          sensors for Northwest Ohio drivers and insurance adjusters. Fast
          24/7 tow-in intake off I-75 at{" "}
          <strong className="text-white">{SITE_CONFIG.campusAddress}</strong>.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-xs">
          <a
            href={SITE_CONFIG.mainPhoneHref}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 font-bold text-slate-950 hover:bg-sky-400"
          >
            <Phone className="h-3.5 w-3.5" />
            Emergency Tow &amp; Body Shop: {SITE_CONFIG.mainPhone}
          </a>
          <a
            href="/api/collision-estimates"
            className="inline-flex items-center rounded-xl border border-slate-700 px-4 py-2 font-mono text-sky-300 hover:bg-slate-900"
          >
            GET /api/collision-estimates (B2B Capability Feed)
          </a>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
              <ShieldCheck className="h-4 w-4" />
              <span>Factory Certifications &amp; Capabilities</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-slate-950">
              Built for Modern High-Tech, Volvo &amp; Electric Vehicles
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {SITE_CONFIG.trustSignals.oemCertifications.map((cert) => (
                <li key={cert} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span className="font-medium">{cert}</span>
                </li>
              ))}
              <li className="flex items-start gap-2.5">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                <span>
                  <strong>In-House Pre- &amp; Post-Repair ADAS Calibration:</strong>{" "}
                  Radar, Pilot Assist, Super Cruise, IQ.DRIVE, and 360° camera
                  recalibration completed on campus—zero third-party sublet delays.
                </span>
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              For Local Insurance Adjusters &amp; Stranded Drivers
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs leading-5">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="font-bold text-slate-950">
                  B2B Adjuster Fast-Track (30-Min SLA)
                </div>
                <p className="mt-1.5 text-slate-600">
                  Direct OEM repair procedures, genuine parts sourcing from our
                  on-site GM/VW/Volvo parts warehouse, and transparent cycle-time
                  updates to cut rental-car days.
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="font-bold text-slate-950">
                  Stranded on I-75, I-475 or US-23?
                </div>
                <p className="mt-1.5 text-slate-600">
                  Select <strong>Stranded / Tow-In</strong> to trigger our
                  15-minute urgent response tier with direct tow drop-off to
                  26875 North Dixie Hwy and insurance claim support.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Collision Center FAQs
            </h2>
            <div className="mt-4 divide-y divide-slate-200">
              {COLLISION_FAQS.map((faq, i) => (
                <details key={i} open className="py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-950">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-xs leading-6 text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-6">
          <div className="sticky top-28">
            <CollisionIntakeForm />
          </div>
        </aside>
      </div>
    </main>
  );
}
