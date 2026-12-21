"use client";

import { useState } from "react";
import { CheckCircle2, DollarSign, Loader2 } from "lucide-react";

interface AgedUnitOption {
  vin: string;
  label: string;
  daysInStock: number;
  retailDollars: number;
  floorDollars: number;
}

export function WholesaleOfferForm({ units }: { units: AgedUnitOption[] }) {
  const [vin, setVin] = useState(units[0]?.vin ?? "");
  const selected = units.find((u) => u.vin === vin) ?? units[0];
  const [buyerType, setBuyerType] = useState<
    "dealer" | "wholesaler" | "ai_buyer_bot" | "auction_network"
  >("dealer");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dealerLicense, setDealerLicense] = useState("");
  const [offerAmountDollars, setOfferAmountDollars] = useState(
    String(selected?.floorDollars ?? 25000)
  );
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decision, setDecision] = useState<{
    offerId: string;
    autoDecision: string;
    message: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/wholesale/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vin,
          buyerType,
          companyName,
          contactName,
          email,
          phone: phone || undefined,
          dealerLicense: dealerLicense || undefined,
          offerAmountDollars: Number(offerAmountDollars),
          notes: notes || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        offerId?: string;
        autoDecision?: string;
        message?: string;
      };
      if (!res.ok) throw new Error(data.error || "Unable to submit bid");
      setDecision({
        offerId: data.offerId || "LOGGED",
        autoDecision: data.autoDecision || "counter_ready",
        message: data.message || "Wholesale offer logged.",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Submit Automated Wholesale / Liquidation Bid
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Instant floor-price evaluation for licensed dealers, wholesalers &amp; sourcing desks.
          </p>
        </div>
        <DollarSign className="h-5 w-5 text-emerald-600" />
      </div>

      {decision ? (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            <span>
              Bid {decision.offerId} —{" "}
              {decision.autoDecision.replace(/_/g, " ").toUpperCase()}
            </span>
          </div>
          <p className="mt-2 text-xs leading-5">{decision.message}</p>
          <button
            type="button"
            onClick={() => setDecision(null)}
            className="mt-3 text-xs font-semibold text-emerald-800 underline"
          >
            Submit another aged-unit bid
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Aged Unit (55+ Days In Stock)
            </label>
            <select
              value={vin}
              onChange={(e) => {
                const nextVin = e.target.value;
                setVin(nextVin);
                const found = units.find((u) => u.vin === nextVin);
                if (found) setOfferAmountDollars(String(found.floorDollars));
              }}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {units.map((u) => (
                <option key={u.vin} value={u.vin}>
                  {u.label} ({u.daysInStock}d · Retail $
                  {u.retailDollars.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Buyer Channel
              </label>
              <select
                value={buyerType}
                onChange={(e) =>
                  setBuyerType(
                    e.target.value as
                      | "dealer"
                      | "wholesaler"
                      | "ai_buyer_bot"
                      | "auction_network"
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="dealer">Licensed Dealer</option>
                <option value="wholesaler">Regional Wholesaler</option>
                <option value="auction_network">Digital Auction Network</option>
                <option value="ai_buyer_bot">Automated Sourcing Agent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Cash Buy Bid ($) *
              </label>
              <input
                required
                type="number"
                min={2000}
                step={100}
                value={offerAmountDollars}
                onChange={(e) => setOfferAmountDollars(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Dealership / Company *
              </label>
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Midwest Auto Wholesale LLC"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Dealer License # (Optional)
              </label>
              <input
                value={dealerLicense}
                onChange={(e) => setDealerLicense(e.target.value)}
                placeholder="OH-UD019284"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Buyer Name *
              </label>
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Sam Carter"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sam@wholesale.com"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(419) 555-0155"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pickup / Transport Notes
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Same-week transport from Perrysburg, OH..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Evaluating Against Floor...</span>
              </>
            ) : (
              <span>Submit Instant Liquidation Bid</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
