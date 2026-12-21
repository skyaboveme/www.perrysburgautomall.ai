import type { Metadata } from "next";
import Link from "next/link";
import {
  Car,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import { CollisionIntakeForm } from "@/components/CollisionIntakeForm";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG } from "@/lib/dealerships";
import {
  buildBreadcrumbJsonLdNode,
  buildFaqJsonLdNode,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

const WRECK_CENTER_MEDIA = {
  logo: "https://pictures.dealer.com/p/perrysburgbodyshop/0040/3ba3932a0b1dbe7677929b25743027b9x.jpg?impolicy=downsize&h=240",
  facilityHero:
    "https://pictures.dealer.com/p/perrysburgbodyshop/0763/4c9f012c11d09e8cdd17a0b41bb8afd1x.jpg?impolicy=downsize_bkpt&w=1440",
  collisionPhoto:
    "https://pictures.dealer.com/p/perrysburgbodyshop/1428/0bab108209fb1d057b8f6bffdaff0e92x.jpg?impolicy=downsize_bkpt&w=721",
  doorRepairPhoto:
    "https://pictures.dealer.com/p/perrysburgbodyshop/0662/30485aa0c5ad6b1378df8342773dbef1x.jpg?impolicy=downsize_bkpt&w=624",
  fenderInspectPhoto:
    "https://pictures.dealer.com/p/perrysburgbodyshop/1953/7bae1b3014d9c6dfc8068b7b89378880x.jpg?impolicy=downsize_bkpt&w=624",
  keepGoingPhoto:
    "https://pictures.dealer.com/p/perrysburgbodyshop/0797/7bd6876ffd18a5071d1123454fbdba3ex.jpg?impolicy=downsize_bkpt&w=624",
  campusMap:
    "https://pictures.dealer.com/p/perrysburgbodyshop/1422/aedd78e746a58dfb7299b6dfe83ff36dx.jpg",
};

export const metadata: Metadata = {
  title:
    "The Wreck Center at Perrysburg Auto Mall | Auto Body Shop & Collision Repair in Perrysburg, OH",
  description:
    "23,500 sq. ft. full-service collision center at Perrysburg Auto Mall. Works with 43+ insurance companies, lifetime repair warranty, free estimates, towing, on-site rentals, and Volvo/EV certified repair.",
  alternates: { canonical: `${SITE_CONFIG.domain}/collision` },
};

const WRECK_SERVICES = [
  "Collision & Paint Repair",
  "Structure & Metal Repair",
  "Axalta Water-Based Refinishing",
  "Paintless Dent Repair",
  "Glass & Windshield Replacement",
  "Auto Body Restoration",
  "EV & Volvo Certified Repair",
  "In-House ADAS Calibration",
  "On-Site Car Rentals",
  "Towing Coordination",
  "Complete Detail Shop",
  "Free Non-Insurance Estimates",
];

const REPAIR_STEPS = [
  { num: "01", title: "Loss Notice", desc: "Notify your insurer & choose The Wreck Center." },
  { num: "02", title: "Claim Management", desc: "We coordinate directly with 43+ carriers." },
  { num: "03", title: "Estimate & Inspection", desc: "Drive-through bays & ~24-hr initial review." },
  { num: "04", title: "Repair Planning", desc: "OEM parts ordered & schedule locked." },
  { num: "05", title: "Structure & Metal", desc: "2 frame machines & smart spot welders." },
  { num: "06", title: "Axalta Refinishing", desc: "4 downdraft booths & water-based paint." },
  { num: "07", title: "Reassembly & ADAS", desc: "Precision trim fit & sensor calibration." },
  { num: "08", title: "Final QC & Detail", desc: "Full wash, detail & safety inspection." },
  { num: "09", title: "Lifetime Guarantee", desc: "Backed by our lifetime repair warranty." },
];

const COLLISION_FAQS = [
  {
    question: "Which insurance companies does The Wreck Center work with?",
    answer:
      "The Wreck Center at Perrysburg Auto Mall works directly with over 43 insurance companies, coordinating approvals, tear-down supplements, direct insurer payments, and on-site rentals.",
  },
  {
    question: "Does The Wreck Center repair all makes, Volvos, and EVs?",
    answer:
      "Yes. Our 23,500 sq. ft. facility repairs all makes and models—including Buick, GMC, Volkswagen, Volvo, Chevy, Ford, Dodge, Toyota, Honda, Kia, Hyundai, Mazda, foreign, specialty, and electric/hybrid vehicles.",
  },
  {
    question: "Do you offer a warranty, towing, and on-site rental cars?",
    answer:
      "Yes. All repairs (excluding rust repairs) are backed by a lifetime warranty. We also arrange towing directly to our Perrysburg facility and offer convenient on-site car rentals.",
  },
];

export default function CollisionCenterPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AutoBodyShop",
              "@id": `${SITE_CONFIG.domain}/collision#collision`,
              name: "The Wreck Center at Perrysburg Auto Mall",
              logo: WRECK_CENTER_MEDIA.logo,
              image: WRECK_CENTER_MEDIA.facilityHero,
              description:
                "23,500 sq. ft. auto body and collision center at Perrysburg Auto Mall featuring drive-through estimating bays, 4 downdraft spray booths, Axalta water-based paint, 43+ insurance partnerships, on-site rentals, towing, and a lifetime repair warranty.",
              url: `${SITE_CONFIG.domain}/collision`,
              telephone: SITE_CONFIG.mainPhone,
              email: "wreckcenter@pbautomall.com",
              openingHours: ["Mo-Fr 07:30-17:00"],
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
                latitude: 41.5427788,
                longitude: -83.634665,
              },
              areaServed: SITE_CONFIG.areaServed,
            },
            buildFaqJsonLdNode(COLLISION_FAQS),
            buildBreadcrumbJsonLdNode([
              { name: "Home", url: SITE_CONFIG.domain },
              {
                name: "The Wreck Center (Collision)",
                url: `${SITE_CONFIG.domain}/collision`,
              },
            ]),
          ],
        }}
      />

      {/* Brand Strip matching thewreckcenter.com */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-5 py-3 shadow-xs">
        <div className="flex items-center gap-4">
          <img
            src={WRECK_CENTER_MEDIA.logo}
            alt="The Wreck Center at Perrysburg Auto Mall"
            className="h-10 w-auto object-contain"
          />
          <span className="hidden text-xs font-medium text-neutral-500 sm:inline">
            23,500 Sq. Ft. Full-Service Auto Body &amp; Collision Center
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <a
            href={SITE_CONFIG.mainPhoneHref}
            className="inline-flex items-center gap-1.5 text-neutral-900 hover:text-[#F26926]"
          >
            <Phone className="h-3.5 w-3.5 text-[#F26926]" />
            {SITE_CONFIG.mainPhone}
          </a>
          <a
            href="#start-repair"
            className="rounded-full bg-[#F26926] px-4 py-1.5 text-white transition hover:bg-[#CE5920]"
          >
            Schedule Estimate
          </a>
        </div>
      </div>

      {/* ICONIC WRECK CENTER MODULAR BENTO COLLAGE HERO (mirrors thewreckcenter.com) */}
      <section className="space-y-2.5">
        {/* Row 1: Burnt Orange #AA491A Diagonal Panel + Real Facility Building Photo */}
        <div className="grid gap-2.5 lg:grid-cols-12">
          <div
            className="relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-xl p-8 text-center text-white lg:col-span-5 lg:min-h-[340px]"
            style={{
              backgroundColor: "#AA491A",
              backgroundImage:
                "linear-gradient(115deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.06) 54%, rgba(0,0,0,0.12) 54.2%, rgba(0,0,0,0.12) 100%)",
            }}
          >
            <h1 className="font-pam-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
              Welcome to The Wreck Center at Perrysburg Auto Mall
            </h1>
            <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#FCDCCB]">
              43+ Insurance Carriers · Lifetime Warranty · All Makes &amp; EVs
            </p>
          </div>

          <div className="relative min-h-[260px] overflow-hidden rounded-xl bg-neutral-900 lg:col-span-7 lg:min-h-[340px]">
            <img
              src={WRECK_CENTER_MEDIA.facilityHero}
              alt="The Wreck Center at Perrysburg Auto Mall drive-through estimate bays and collision facility"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Row 2: Real Collision Photo + 3 Dark-Tinted Photo Action Tiles with Orange Icons */}
        <div className="grid gap-2.5 lg:grid-cols-12">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-neutral-900 lg:col-span-5 lg:aspect-auto lg:min-h-[210px]">
            <img
              src={WRECK_CENTER_MEDIA.collisionPhoto}
              alt="Collision repair at The Wreck Center in Perrysburg, OH"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 lg:col-span-7">
            <a
              href="#start-repair"
              className="group relative flex min-h-[160px] flex-col items-center justify-center overflow-hidden rounded-xl bg-neutral-900 p-4 text-center text-white lg:min-h-[210px]"
            >
              <img
                src={WRECK_CENTER_MEDIA.fenderInspectPhoto}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105 group-hover:opacity-50"
              />
              <div className="relative z-10 flex flex-col items-center">
                <Wrench className="h-10 w-10 text-[#F26926] sm:h-12 sm:w-12" />
                <span className="mt-3 font-pam-serif text-base font-bold sm:text-xl">
                  Schedule Estimate
                </span>
              </div>
            </a>

            <a
              href="#services"
              className="group relative flex min-h-[160px] flex-col items-center justify-center overflow-hidden rounded-xl bg-neutral-900 p-4 text-center text-white lg:min-h-[210px]"
            >
              <img
                src={WRECK_CENTER_MEDIA.doorRepairPhoto}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105 group-hover:opacity-50"
              />
              <div className="relative z-10 flex flex-col items-center">
                <Tag className="h-10 w-10 text-[#F26926] sm:h-12 sm:w-12" />
                <span className="mt-3 font-pam-serif text-base font-bold sm:text-xl">
                  Our Services
                </span>
              </div>
            </a>

            <a
              href="#location"
              className="group relative flex min-h-[160px] flex-col items-center justify-center overflow-hidden rounded-xl bg-neutral-900 p-4 text-center text-white lg:min-h-[210px]"
            >
              <img
                src={WRECK_CENTER_MEDIA.keepGoingPhoto}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105 group-hover:opacity-50"
              />
              <div className="relative z-10 flex flex-col items-center">
                <Car className="h-10 w-10 text-[#F26926] sm:h-12 sm:w-12" />
                <span className="mt-3 font-pam-serif text-base font-bold sm:text-xl">
                  Contact &amp; Map
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* CLEAN FACILITY STATS STRIP */}
      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["23,500 sq. ft.", "Collision Facility"],
          ["43+ Insurers", "Direct Claim Partners"],
          ["4 Spray Booths", "Axalta Water-Based Paint"],
          ["Lifetime Warranty", "All Repairs (Excl. Rust)"],
        ].map(([val, lbl]) => (
          <div
            key={lbl}
            className="rounded-xl border border-neutral-200 bg-white px-5 py-4 text-center shadow-xs"
          >
            <dd className="font-pam-serif text-xl font-bold text-[#AA491A] sm:text-2xl">
              {val}
            </dd>
            <dt className="mt-0.5 text-xs font-medium text-neutral-500">
              {lbl}
            </dt>
          </div>
        ))}
      </dl>

      {/* 50/50 VISUAL FACILITY + SERVICES ("We Do It All") */}
      <section
        id="services"
        className="mt-10 grid items-center gap-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs lg:grid-cols-12"
      >
        <div className="h-full lg:col-span-5">
          <img
            src={WRECK_CENTER_MEDIA.fenderInspectPhoto}
            alt="Certified technician inspecting vehicle at The Wreck Center"
            className="h-full min-h-[280px] w-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-8 lg:col-span-7">
          <p className="text-xs font-bold uppercase tracking-widest text-[#F26926]">
            We Do It All · All Makes, Volvo &amp; EVs
          </p>
          <h2 className="mt-1 font-pam-serif text-2xl font-bold text-black sm:text-3xl">
            Certified Collision, Paint, Glass &amp; Rentals Under One Roof
          </h2>
          <p className="mt-2.5 text-sm leading-6 text-neutral-600">
            Staffed by 12 body technicians, 4 paint technicians, 3 estimators,
            and dedicated parts &amp; insurance coordinators—equipped with
            drive-through estimating bays, 2 frame machines, smart spot welders,
            and on-site rental vehicles.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {WRECK_SERVICES.map((svc) => (
              <span
                key={svc}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-800"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#F26926]" />
                {svc}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* COMPACT 9-STEP REPAIR PROCESS ("Hit The Road Feeling Brand New") */}
      <section id="process" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#F26926]">
              9-Step Repair Process
            </p>
            <h2 className="mt-1 font-pam-serif text-2xl font-bold text-black sm:text-3xl">
              Hit The Road Feeling Brand New
            </h2>
          </div>
          <a
            href="#start-repair"
            className="text-xs font-bold text-[#AA491A] hover:underline"
          >
            Start Step 1 Online →
          </a>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-3">
          {REPAIR_STEPS.map((step) => (
            <div
              key={step.num}
              className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#AA491A] font-pam-serif text-xs font-bold text-white">
                {step.num}
              </span>
              <div>
                <h3 className="text-sm font-bold text-black">{step.title}</h3>
                <p className="mt-0.5 text-xs text-neutral-500">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE ESTIMATE, B2B ADJUSTER & TOW-IN INTAKE + REAL PHOTO */}
      <section
        id="start-repair"
        className="mt-12 grid items-start gap-8 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
            <img
              src={WRECK_CENTER_MEDIA.doorRepairPhoto}
              alt="Auto body restoration and paint refinishing at The Wreck Center"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F26926]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>We Keep You Going</span>
              </div>
              <h2 className="mt-1 font-pam-serif text-2xl font-bold text-black">
                Fast Online Estimate, Adjuster Portal &amp; Towing
              </h2>
              <p className="mt-2 text-xs leading-6 text-neutral-600">
                Submit your vehicle info and insurance carrier below for a
                24-hour estimator callback—or select{" "}
                <strong>Insurance Adjuster</strong> or{" "}
                <strong>Stranded / Tow-In</strong> for priority routing.
              </p>
              <a
                href="/api/collision-estimates"
                className="mt-3 inline-block font-mono text-[11px] font-semibold text-[#AA491A] hover:underline"
              >
                B2B Adjuster &amp; Capability API →
              </a>
            </div>
          </div>

          {/* Concise Collapsible FAQs */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs">
            <h3 className="font-pam-serif text-lg font-bold text-black">
              Quick Answers
            </h3>
            <div className="mt-3 divide-y divide-neutral-200">
              {COLLISION_FAQS.map((faq, i) => (
                <details key={i} open={i === 0} className="py-2.5">
                  <summary className="cursor-pointer text-xs font-bold text-black sm:text-sm">
                    {faq.question}
                  </summary>
                  <p className="mt-1.5 text-xs leading-5 text-neutral-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <CollisionIntakeForm />
        </div>
      </section>

      {/* REAL CAMPUS SATELLITE MAP & HOURS (mirrors thewreckcenter.com bottom split) */}
      <section
        id="location"
        className="mt-12 grid overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#F26926]">
              Located Behind Perrysburg Auto Mall
            </p>
            <h2 className="mt-1 font-pam-serif text-2xl font-bold text-black">
              Hours &amp; Directions
            </h2>

            <div className="mt-5 space-y-3 text-sm text-neutral-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F26926]" />
                <span>{SITE_CONFIG.campusAddress}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F26926]" />
                <a
                  href={SITE_CONFIG.mainPhoneHref}
                  className="font-bold text-black hover:text-[#F26926]"
                >
                  {SITE_CONFIG.mainPhone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#F26926]" />
                <a
                  href="mailto:wreckcenter@pbautomall.com"
                  className="font-medium text-neutral-800 hover:text-[#F26926]"
                >
                  wreckcenter@pbautomall.com
                </a>
              </p>
              <div className="flex items-start gap-2.5 border-t border-neutral-100 pt-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F26926]" />
                <div className="text-xs leading-6">
                  <div>
                    <strong className="text-black">Monday – Friday:</strong>{" "}
                    7:30 AM – 5:00 PM
                  </div>
                  <div>
                    <strong className="text-black">Saturday – Sunday:</strong>{" "}
                    Closed
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-bold">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                "The Wreck Center " + SITE_CONFIG.campusAddress
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#AA491A] px-5 py-2.5 text-white transition hover:bg-[#F26926]"
            >
              Get Directions
            </a>
            <Link
              href="/"
              className="rounded-full border border-neutral-300 px-5 py-2.5 text-neutral-800 hover:bg-neutral-50"
            >
              Shop Campus Vehicles
            </Link>
          </div>
        </div>

        <div className="relative min-h-[280px] bg-neutral-900 lg:col-span-7">
          <img
            src={WRECK_CENTER_MEDIA.campusMap}
            alt="Annotated satellite map showing The Wreck Center behind Perrysburg Auto Mall on Dixie Hwy"
            className="h-full w-full object-cover"
          />
        </div>
      </section>
    </main>
  );
}
