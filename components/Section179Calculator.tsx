"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export function Section179Calculator() {
  const [vehiclePrice, setVehiclePrice] = useState(66200);
  const [quantity, setQuantity] = useState(1);
  const [businessUsePct, setBusinessUsePct] = useState(100);
  const [taxBracketPct, setTaxBracketPct] = useState(28);
  const [vehicleClass, setVehicleClass] = useState<"commercial_hd" | "heavy_suv">(
    "commercial_hd"
  );

  const totalPurchase = vehiclePrice * quantity;
  const businessBasis = totalPurchase * (businessUsePct / 100);

  // Illustrative IRS Section 179 rules:
  // Heavy commercial trucks/vans (>6,000 lb GVWR & >6ft bed or non-passenger cargo): up to 100% first-year deduction
  // Heavy SUVs (>6,000 lb GVWR passenger SUV like Yukon/XC90): capped Section 179 limit (~$31,300/unit) + bonus depreciation on remainder
  const perUnitSec179Cap = vehicleClass === "commercial_hd" ? vehiclePrice : 31300;
  const sec179Deduction = Math.min(
    businessBasis,
    perUnitSec179Cap * quantity * (businessUsePct / 100)
  );
  const remainingBasis = Math.max(0, businessBasis - sec179Deduction);
  const bonusDepreciation = remainingBasis * 0.4; // Conservative illustrative 40% bonus rate
  const totalYear1Deduction = Math.round(sec179Deduction + bonusDepreciation);
  const estimatedTaxSavings = Math.round(
    totalYear1Deduction * (taxBracketPct / 100)
  );
  const netAfterTaxCost = Math.max(0, totalPurchase - estimatedTaxSavings);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
            Instant B2B Tax Write-Off Estimator
          </span>
          <h2 className="mt-2 text-xl font-extrabold">
            Section 179 Fleet Deduction Calculator
          </h2>
        </div>
        <Calculator className="h-6 w-6 text-sky-400" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Vehicle Type (&gt;6,000 lb GVWR)
          </label>
          <select
            value={vehicleClass}
            onChange={(e) =>
              setVehicleClass(e.target.value as "commercial_hd" | "heavy_suv")
            }
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          >
            <option value="commercial_hd">
              Work Truck / Cargo Van / Chassis Cab (100% Commercial)
            </option>
            <option value="heavy_suv">
              Heavy SUV &gt;6,000 lb GVWR (Yukon, Enclave, XC90, Atlas)
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Unit Price ($)
          </label>
          <input
            type="number"
            min={15000}
            max={150000}
            step={500}
            value={vehiclePrice}
            onChange={(e) => setVehiclePrice(Number(e.target.value) || 0)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Fleet Quantity ({quantity} vehicle{quantity > 1 ? "s" : ""})
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="mt-2 w-full accent-sky-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Business Use ({businessUsePct}%) · Est. Tax Rate ({taxBracketPct}%)
          </label>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <select
              value={businessUsePct}
              onChange={(e) => setBusinessUsePct(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
            >
              <option value={100}>100% Business</option>
              <option value={80}>80% Business</option>
              <option value={60}>60% Business</option>
            </select>
            <select
              value={taxBracketPct}
              onChange={(e) => setTaxBracketPct(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
            >
              <option value={21}>21% C-Corp</option>
              <option value={24}>24% Bracket</option>
              <option value={28}>28% Combined</option>
              <option value={35}>35% Combined</option>
            </select>
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800 pt-5">
        <div className="rounded-xl bg-slate-900 p-3.5">
          <dt className="text-[11px] text-slate-400">Est. Year-1 Deduction</dt>
          <dd className="mt-1 text-lg font-extrabold text-sky-400">
            ${totalYear1Deduction.toLocaleString()}
          </dd>
        </div>
        <div className="rounded-xl bg-slate-900 p-3.5">
          <dt className="text-[11px] text-slate-400">Est. Tax Savings</dt>
          <dd className="mt-1 text-lg font-extrabold text-emerald-400">
            ${estimatedTaxSavings.toLocaleString()}
          </dd>
        </div>
        <div className="rounded-xl bg-slate-900 p-3.5">
          <dt className="text-[11px] text-slate-400">Net After-Tax Cost</dt>
          <dd className="mt-1 text-lg font-extrabold text-white">
            ${netAfterTaxCost.toLocaleString()}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] leading-4 text-slate-400">
        Illustrative estimate only for vehicles placed in service &gt;50% for business use. Consult your CPA or tax advisor for exact IRS Section 179 and bonus depreciation eligibility.
      </p>
    </div>
  );
}
