"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCompareArrows,
  Heart,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { formatDollars } from "@/lib/ai/enrichment";
import { SITE_CONFIG } from "@/lib/dealerships";

export interface AppVehicle {
  vin: string;
  slug: string;
  stockNumber: string;
  condition: "new" | "cpo" | "used";
  year: number;
  make: string;
  model: string;
  trim: string;
  bodyStyle: string;
  drivetrain: string;
  fuelType: string;
  transmission: string;
  engine: string;
  mpgCity?: number;
  mpgHwy?: number;
  evRangeMiles?: number;
  mileage: number;
  exteriorColor: string;
  interiorColor: string;
  seatingCapacity: number;
  towingCapacityLbs?: number;
  msrpCents: number;
  salePriceCents: number;
  dealershipId: string;
  dealershipSlug: string;
  dealershipName: string;
  dealershipShortName: string;
  dealerVdpUrl: string;
  images: string[];
  features: string[];
  section179Eligible: boolean;
}

type CategoryKey =
  | "all"
  | "new"
  | "preowned"
  | "suv"
  | "truck"
  | "ev"
  | "under40"
  | "buick-gmc"
  | "volkswagen"
  | "volvo"
  | "saved";

function AppVehicleCard({
  v,
  saved,
  compared,
  onToggleSave,
  onToggleCompare,
  onOpenQuickView,
}: {
  v: AppVehicle;
  saved: boolean;
  compared: boolean;
  onToggleSave: (vin: string) => void;
  onToggleCompare: (vin: string) => void;
  onOpenQuickView: (v: AppVehicle) => void;
}) {
  const [imgIdx, setImgIdx] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const fallback = `/api/media/${v.vin}`;
  const imgs = v.images.length > 0 ? v.images : [fallback];
  const src = broken[imgIdx] ? fallback : imgs[imgIdx] ?? fallback;

  const savings = Math.max(0, v.msrpCents - v.salePriceCents);

  return (
    <article className="group flex flex-col">
      {/* Clean Rounded Photo Frame */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-neutral-100">
        <button
          type="button"
          onClick={() => onOpenQuickView(v)}
          className="block h-full w-full text-left focus:outline-none"
          aria-label={`Preview ${v.year} ${v.make} ${v.model}`}
        >
          <img
            src={src}
            alt={`${v.year} ${v.make} ${v.model} ${v.trim} in ${v.exteriorColor}`}
            loading="lazy"
            onError={() => setBroken((p) => ({ ...p, [imgIdx]: true }))}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </button>

        {/* Subtle Top-Right Heart Button */}
        <button
          type="button"
          aria-label={saved ? "Remove from saved" : "Save vehicle"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(v.vin);
          }}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-sm backdrop-blur-xs transition hover:scale-105 hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 ${
              saved
                ? "fill-[#F36F21] text-[#F36F21]"
                : "text-neutral-700"
            }`}
          />
        </button>

        {/* Subtle Single Context Tag (only when notable) */}
        <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
          {savings >= 250000 ? (
            <span className="rounded-full bg-[#F36F21] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
              Save {formatDollars(savings)}
            </span>
          ) : v.fuelType === "Electric" || v.fuelType === "Plug-In Hybrid" ? (
            <span className="rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
              {v.fuelType}
            </span>
          ) : v.condition === "cpo" ? (
            <span className="rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
              Certified
            </span>
          ) : null}
        </div>

        {/* Multi-Photo Swipe Arrows */}
        {imgs.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((i) => (i - 1 + imgs.length) % imgs.length);
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-neutral-900 opacity-0 shadow-sm transition hover:bg-white group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((i) => (i + 1) % imgs.length);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-neutral-900 opacity-0 shadow-sm transition hover:bg-white group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1">
              {imgs.slice(0, 4).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === imgIdx ? "w-4 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Ultra-Clean 3-Line Card Metadata */}
      <div className="mt-3 px-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[15px] font-semibold text-neutral-950">
            <Link
              href={`/vehicles/${v.slug}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
                  e.preventDefault();
                  onOpenQuickView(v);
                }
              }}
              className="hover:text-[#F36F21]"
            >
              {v.year} {v.make} {v.model}
            </Link>
          </h3>
          <span className="shrink-0 text-[15px] font-bold text-neutral-950">
            {formatDollars(v.salePriceCents)}
          </span>
        </div>

        <p className="mt-0.5 truncate text-xs text-neutral-500">
          {v.trim} · {v.drivetrain} ·{" "}
          {v.mileage < 50 ? "New" : `${v.mileage.toLocaleString()} mi`}
        </p>

        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span className="text-neutral-400">
            {v.dealershipShortName} · {v.exteriorColor}
          </span>
          <button
            type="button"
            onClick={() => onToggleCompare(v.vin)}
            className={`shrink-0 font-medium transition ${
              compared
                ? "text-[#F36F21]"
                : "text-neutral-400 hover:text-neutral-900"
            }`}
          >
            {compared ? "✓ Comparing" : "+ Compare"}
          </button>
        </div>
      </div>
    </article>
  );
}

function QuickViewSheet({
  vehicle,
  saved,
  onToggleSave,
  onClose,
}: {
  vehicle: AppVehicle;
  saved: boolean;
  onToggleSave: (vin: string) => void;
  onClose: () => void;
}) {
  const [imgIdx, setImgIdx] = useState(0);
  const [showInquiry, setShowInquiry] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const fallback = `/api/media/${vehicle.vin}`;
  const imgs = vehicle.images.length > 0 ? vehicle.images : [fallback];
  const docFee = SITE_CONFIG.trustSignals.docFeeDollars;

  async function submitQuickLead(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setErr(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vin: vehicle.vin,
          dealershipId: vehicle.dealershipId,
          leadType: "test_drive",
          firstName,
          lastName,
          email,
          phone: phone || undefined,
          comments: `Quick-view inquiry for ${vehicle.year} ${vehicle.make} ${vehicle.model} (Stock #${vehicle.stockNumber})`,
        }),
      });
      const data = (await res.json()) as { leadId?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Unable to send inquiry");
      setSentId(data.leadId || "CONFIRMED");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Unable to submit");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl">
        {/* Sticky Sheet Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-100 bg-white/95 px-6 py-4 backdrop-blur-md">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              {vehicle.dealershipName} · #{vehicle.stockNumber}
            </div>
            <h2 className="truncate text-lg font-bold text-neutral-950">
              {vehicle.year} {vehicle.make} {vehicle.model} {vehicle.trim}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleSave(vehicle.vin)}
              aria-label="Save vehicle"
              className="rounded-full p-2 text-neutral-600 hover:bg-neutral-100"
            >
              <Heart
                className={`h-5 w-5 ${
                  saved ? "fill-[#F36F21] text-[#F36F21]" : ""
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Interactive Photo Gallery */}
          <div>
            <div className="overflow-hidden rounded-2xl bg-neutral-100">
              <img
                src={imgs[imgIdx] ?? fallback}
                alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            {imgs.length > 1 && (
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {imgs.slice(0, 4).map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setImgIdx(idx)}
                    className={`overflow-hidden rounded-xl border-2 transition ${
                      idx === imgIdx
                        ? "border-[#F36F21]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Angle ${idx + 1}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Transparent Price Block */}
          <div className="rounded-2xl bg-neutral-50 p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs text-neutral-500">Campus Price</div>
                <div className="text-3xl font-bold tracking-tight text-neutral-950">
                  {formatDollars(vehicle.salePriceCents)}
                </div>
              </div>
              <div className="text-right text-xs">
                <div className="inline-flex items-center gap-1 font-semibold text-neutral-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#F36F21]" />
                  <span>+${docFee} Ohio Doc Fee</span>
                </div>
                <div className="text-neutral-500">
                  Pre-tax:{" "}
                  <strong className="text-neutral-900">
                    {formatDollars(vehicle.salePriceCents + docFee * 100)}
                  </strong>{" "}
                  · $0 add-ons
                </div>
              </div>
            </div>
          </div>

          {/* Clean Action Buttons */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowInquiry((s) => !s)}
              className="flex-1 rounded-full bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#F36F21]"
            >
              {showInquiry ? "Hide Form" : "Check Availability / Test Drive"}
            </button>
            <Link
              href={`/vehicles/${vehicle.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-300 px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50"
            >
              <span>Full Page</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Optional Clean Inline Quick Inquiry */}
          {showInquiry && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              {sentId ? (
                <div className="flex items-start gap-2.5 text-sm text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <div className="font-semibold">
                      Sent directly to {vehicle.dealershipName}
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-600">
                      Reference {sentId}. We&apos;ll confirm keys &amp;
                      availability shortly.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitQuickLead} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name *"
                      className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name *"
                      className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email *"
                      className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone (optional)"
                      className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  {err && <p className="text-xs text-red-600">{err}</p>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F36F21] py-2.5 text-sm font-semibold text-white hover:bg-[#D95B14] disabled:opacity-50"
                  >
                    {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Confirm Availability</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Clean Spec Grid */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-neutral-100 pt-5 text-xs">
            {[
              ["Mileage", `${vehicle.mileage.toLocaleString()} mi`],
              ["Drivetrain", vehicle.drivetrain],
              ["Engine", vehicle.engine],
              ["Transmission", vehicle.transmission],
              [
                "Efficiency",
                vehicle.evRangeMiles
                  ? `${vehicle.evRangeMiles} mi EV range`
                  : vehicle.mpgCity && vehicle.mpgHwy
                  ? `${vehicle.mpgCity}/${vehicle.mpgHwy} MPG`
                  : vehicle.fuelType,
              ],
              ["Seating", `${vehicle.seatingCapacity} passengers`],
              ["Exterior", vehicle.exteriorColor],
              ["Interior", vehicle.interiorColor],
              ["Stock #", vehicle.stockNumber],
              ["VIN", vehicle.vin],
            ].map(([k, val]) => (
              <div key={k}>
                <dt className="text-neutral-400">{k}</dt>
                <dd className="mt-0.5 font-medium text-neutral-900">{val}</dd>
              </div>
            ))}
          </dl>

          {/* Features */}
          {vehicle.features.length > 0 && (
            <div className="border-t border-neutral-100 pt-5">
              <div className="text-xs font-semibold text-neutral-900">
                Highlights
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {vehicle.features.slice(0, 8).map((f) => (
                  <span
                    key={f}
                    className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Native Dealer Link */}
          <div className="border-t border-neutral-100 pt-4">
            <a
              href={`/go/${vehicle.vin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black"
            >
              <span>Open original listing on perrysburgautomall.com</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function VehicleFinderApp({ vehicles }: { vehicles: AppVehicle[] }) {
  const [category, setCategory] = useState<CategoryKey>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc">("featured");
  const [savedVins, setSavedVins] = useState<string[]>([]);
  const [compareVins, setCompareVins] = useState<string[]>([]);
  const [activeVehicle, setActiveVehicle] = useState<AppVehicle | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("pam_saved_vins");
      if (raw) setSavedVins(JSON.parse(raw));
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleSave(vin: string) {
    setSavedVins((prev) => {
      const next = prev.includes(vin)
        ? prev.filter((x) => x !== vin)
        : [...prev, vin];
      try {
        localStorage.setItem("pam_saved_vins", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function toggleCompare(vin: string) {
    setCompareVins((prev) => {
      if (prev.includes(vin)) return prev.filter((x) => x !== vin);
      if (prev.length >= 3) return [...prev.slice(1), vin];
      return [...prev, vin];
    });
  }

  const filtered = useMemo(() => {
    let list = vehicles.filter((v) => {
      switch (category) {
        case "new":
          return v.condition === "new";
        case "preowned":
          return v.condition !== "new";
        case "suv":
          return v.bodyStyle === "SUV";
        case "truck":
          return v.bodyStyle === "Truck" || v.bodyStyle === "Commercial Van";
        case "ev":
          return ["Electric", "Plug-In Hybrid", "Hybrid"].includes(v.fuelType);
        case "under40":
          return v.salePriceCents <= 4000000;
        case "buick-gmc":
          return v.make === "Buick" || v.make === "GMC";
        case "volkswagen":
          return v.make === "Volkswagen";
        case "volvo":
          return v.make === "Volvo";
        case "saved":
          return savedVins.includes(v.vin);
        default:
          return true;
      }
    });

    const trimmed = query.trim().toLowerCase();
    if (trimmed) {
      let q = trimmed;
      let maxPrice: number | null = null;
      const underMatch = q.match(/(?:under|below|max)\s*\$?\s*(\d{2,6})(k)?/i);
      if (underMatch) {
        const n = Number(underMatch[1]);
        maxPrice = underMatch[2] || n < 200 ? n * 1000 : n;
        q = q.replace(underMatch[0], " ");
      }
      const wantAwd = /\b(awd|4wd|4x4|winter|snow)\b/.test(q);
      if (wantAwd) q = q.replace(/\b(awd|4wd|4x4|winter|snow)\b/g, " ");
      const want3Row = /\b(3[- ]?row|7[- ]?pass|family)\b/.test(q);
      if (want3Row) q = q.replace(/\b(3[- ]?row|7[- ]?pass|family)\b/g, " ");
      const wantEv = /\b(ev|electric|phev|hybrid)\b/.test(q);
      if (wantEv) q = q.replace(/\b(ev|electric|phev|hybrid)\b/g, " ");

      const stop = new Set([
        "a",
        "the",
        "for",
        "with",
        "in",
        "show",
        "me",
        "find",
        "suvs",
        "suv",
        "cars",
        "car",
        "perrysburg",
        "toledo",
      ]);
      const terms = q
        .split(/[^a-z0-9.-]+/)
        .filter((t) => t.length >= 2 && !stop.has(t));

      list = list.filter((v) => {
        if (maxPrice && v.salePriceCents / 100 > maxPrice) return false;
        if (wantAwd && v.drivetrain !== "AWD" && v.drivetrain !== "4WD")
          return false;
        if (want3Row && v.seatingCapacity < 7) return false;
        if (
          wantEv &&
          !["Electric", "Plug-In Hybrid", "Hybrid"].includes(v.fuelType)
        )
          return false;
        if (terms.length > 0) {
          const hay = `${v.year} ${v.make} ${v.model} ${v.trim} ${v.bodyStyle} ${v.exteriorColor} ${v.engine} ${v.stockNumber} ${v.vin}`.toLowerCase();
          for (const t of terms) {
            if (!hay.includes(t)) return false;
          }
        }
        return true;
      });
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "price_asc") return a.salePriceCents - b.salePriceCents;
      if (sort === "price_desc") return b.salePriceCents - a.salePriceCents;
      const aScore =
        (a.images.length > 1 ? 100000 : 0) + (a.msrpCents - a.salePriceCents);
      const bScore =
        (b.images.length > 1 ? 100000 : 0) + (b.msrpCents - b.salePriceCents);
      return bScore - aScore;
    });
    return sorted;
  }, [vehicles, category, query, sort, savedVins]);

  const comparedVehicles = useMemo(
    () =>
      compareVins
        .map((vin) => vehicles.find((v) => v.vin === vin))
        .filter((v): v is AppVehicle => Boolean(v)),
    [compareVins, vehicles]
  );

  const categories: Array<{
    key: CategoryKey;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "all", label: "All", icon: <CarFront className="h-4 w-4" /> },
    { key: "new", label: "New", icon: <Sparkles className="h-4 w-4" /> },
    { key: "preowned", label: "Pre-Owned", icon: <Tag className="h-4 w-4" /> },
    { key: "suv", label: "SUVs", icon: <CarFront className="h-4 w-4" /> },
    { key: "truck", label: "Trucks & Vans", icon: <Truck className="h-4 w-4" /> },
    { key: "ev", label: "EV & Hybrid", icon: <Zap className="h-4 w-4" /> },
    { key: "under40", label: "Under $40k", icon: <Tag className="h-4 w-4" /> },
    { key: "buick-gmc", label: "Buick & GMC", icon: null },
    { key: "volkswagen", label: "Volkswagen", icon: null },
    { key: "volvo", label: "Volvo", icon: null },
    ...(savedVins.length > 0
      ? [
          {
            key: "saved" as CategoryKey,
            label: `Saved (${savedVins.length})`,
            icon: <Heart className="h-3.5 w-3.5 fill-[#F36F21] text-[#F36F21]" />,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* CALM, INVITING APP OPENING: "Find your next vehicle" */}
      <section className="mx-auto max-w-3xl pb-6 pt-10 text-center sm:pt-14">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
          Find your next vehicle.
        </h1>
        <p className="mt-3 text-sm text-neutral-500 sm:text-base">
          Buick, GMC, Volkswagen, Volvo &amp; Pre-Owned in Perrysburg, OH —{" "}
          <span className="font-medium text-neutral-800">
            ${SITE_CONFIG.trustSignals.docFeeDollars} doc fee, zero junk add-ons.
          </span>
        </p>

        {/* Pillowy Smart Search Input */}
        <div className="mt-7 flex items-center rounded-full border border-neutral-200 bg-white p-2 shadow-md transition focus-within:border-neutral-400 focus-within:shadow-lg">
          <Search className="ml-3.5 h-5 w-5 shrink-0 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Try "AWD SUV under $45k", "3-row family", "electric", or "GMC"...'
            className="w-full bg-transparent px-3.5 py-2 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="mr-1 rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-black"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F36F21] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
        </div>
      </section>

      {/* CLEAN AIRBNB-STYLE CATEGORY STRIP + SORT */}
      <section className="sticky top-16 z-30 -mx-4 border-y border-neutral-200/70 bg-[#FAFAFA]/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
            {categories.map((c) => {
              const active = category === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-neutral-950 text-white shadow-xs"
                      : "bg-white text-neutral-600 ring-1 ring-neutral-200 hover:text-black hover:ring-neutral-300"
                  }`}
                >
                  {c.icon}
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            <span className="text-xs font-medium text-neutral-500">
              {filtered.length} vehicles
            </span>
            <select
              aria-label="Sort vehicles"
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value as "featured" | "price_asc" | "price_desc"
                )
              }
              className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Lowest price</option>
              <option value="price_desc">Highest price</option>
            </select>
          </div>
        </div>
      </section>

      {/* CLEAN PHOTO-FIRST VEHICLE GRID */}
      <section className="py-8">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-14 text-center">
            <p className="text-base font-semibold text-neutral-900">
              No vehicles match that filter right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
              className="mt-4 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#F36F21]"
            >
              Show all {vehicles.length} vehicles
            </button>
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v) => (
              <AppVehicleCard
                key={v.vin}
                v={v}
                saved={savedVins.includes(v.vin)}
                compared={compareVins.includes(v.vin)}
                onToggleSave={toggleSave}
                onToggleCompare={toggleCompare}
                onOpenQuickView={setActiveVehicle}
              />
            ))}
          </div>
        )}
      </section>

      {/* Slide-Over Quick-View Sheet */}
      {activeVehicle && (
        <QuickViewSheet
          vehicle={activeVehicle}
          saved={savedVins.includes(activeVehicle.vin)}
          onToggleSave={toggleSave}
          onClose={() => setActiveVehicle(null)}
        />
      )}

      {/* Floating Bottom Compare Dock */}
      {comparedVehicles.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-40 flex w-[92%] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-neutral-800 bg-neutral-950/95 px-3 py-2 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 overflow-x-auto pl-1">
            {comparedVehicles.map((v) => (
              <div
                key={v.vin}
                className="flex shrink-0 items-center gap-2 rounded-full bg-neutral-800 pr-2.5"
              >
                <img
                  src={v.images[0] || `/api/media/${v.vin}`}
                  alt={v.model}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="text-xs font-medium">{v.model}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(v.vin)}
                  className="text-neutral-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowCompare(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F36F21] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D95B14]"
          >
            <GitCompareArrows className="h-3.5 w-3.5" />
            <span>Compare ({comparedVehicles.length})</span>
          </button>
        </div>
      )}

      {/* Side-by-Side Visual Compare Modal */}
      {showCompare && comparedVehicles.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-lg font-bold text-neutral-950">
                Compare Side-by-Side
              </h2>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {comparedVehicles.map((v) => (
                <div
                  key={v.vin}
                  className="overflow-hidden rounded-2xl border border-neutral-200"
                >
                  <img
                    src={v.images[0] || `/api/media/${v.vin}`}
                    alt={`${v.year} ${v.make} ${v.model}`}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-4 text-xs">
                    <div className="text-base font-bold text-neutral-950">
                      {v.year} {v.make} {v.model}
                    </div>
                    <div className="text-neutral-500">{v.trim}</div>
                    <dl className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3">
                      <div className="flex justify-between">
                        <dt className="text-neutral-400">Price</dt>
                        <dd className="font-bold text-neutral-950">
                          {formatDollars(v.salePriceCents)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-400">
                          With ${SITE_CONFIG.trustSignals.docFeeDollars} Doc Fee
                        </dt>
                        <dd className="font-bold text-[#F36F21]">
                          {formatDollars(
                            v.salePriceCents +
                              SITE_CONFIG.trustSignals.docFeeDollars * 100
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-400">Drivetrain</dt>
                        <dd className="font-medium">{v.drivetrain}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-400">Mileage</dt>
                        <dd className="font-medium">
                          {v.mileage.toLocaleString()} mi
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-neutral-400">Powertrain</dt>
                        <dd className="max-w-[140px] truncate font-medium">
                          {v.engine}
                        </dd>
                      </div>
                    </dl>
                    <Link
                      href={`/vehicles/${v.slug}`}
                      className="mt-4 block rounded-full bg-neutral-950 py-2.5 text-center font-semibold text-white hover:bg-[#F36F21]"
                    >
                      View Vehicle
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
