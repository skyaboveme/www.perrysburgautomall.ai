"use client";

import { useState } from "react";
import { Zap } from "lucide-react";

export function EvOwnershipCalculator() {
  const [dailyMiles, setDailyMiles] = useState(32);
  const [gasMpg, setGasMpg] = useState(22);
  const [gasPrice, setGasPrice] = useState(3.35);
  const [kwhRate, setKwhRate] = useState(0.15); // Northwest Ohio Toledo Edison / FirstEnergy avg

  const annualMiles = dailyMiles * 330;
  const annualGasCost = Math.round((annualMiles / gasMpg) * gasPrice);

  // EV efficiency ~3.1 mi/kWh average across Ohio 4-season driving
  const annualEvCost = Math.round((annualMiles / 3.1) * kwhRate);

  // PHEV (Volvo T8 Recharge: 32-35 mi electric daily covers up to 34 mi/day on EV, remainder on 27 MPG gas)
  const dailyEvPortion = Math.min(dailyMiles, 34);
  const dailyGasPortion = Math.max(0, dailyMiles - 34);
  const annualPhevCost = Math.round(
    ((dailyEvPortion * 330) / 2.6) * kwhRate +
      ((dailyGasPortion * 330) / 27) * gasPrice
  );

  const evAnnualSavings = Math.max(0, annualGasCost - annualEvCost);
  const phevAnnualSavings = Math.max(0, annualGasCost - annualPhevCost);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
            Northwest Ohio Commute &amp; Charging Calculator
          </span>
          <h2 className="mt-2 text-xl font-extrabold">
            Gas vs. Volvo T8 PHEV vs. Full EV Annual Cost
          </h2>
        </div>
        <Zap className="h-6 w-6 text-emerald-400" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Daily Commute ({dailyMiles} mi/day · ~{annualMiles.toLocaleString()} mi/yr)
          </label>
          <input
            type="range"
            min={10}
            max={90}
            value={dailyMiles}
            onChange={(e) => setDailyMiles(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-400"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            Perrysburg ↔ Downtown Toledo round-trip is ~24 miles
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300">
              Current MPG
            </label>
            <input
              type="number"
              min={12}
              max={45}
              value={gasMpg}
              onChange={(e) => setGasMpg(Number(e.target.value) || 22)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300">
              OH Gas ($/gal)
            </label>
            <input
              type="number"
              step="0.05"
              value={gasPrice}
              onChange={(e) => setGasPrice(Number(e.target.value) || 3.35)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300">
              OH $/kWh
            </label>
            <input
              type="number"
              step="0.01"
              value={kwhRate}
              onChange={(e) => setKwhRate(Number(e.target.value) || 0.15)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3 border-t border-slate-800 pt-5">
        <div className="rounded-xl bg-slate-900 p-4">
          <dt className="text-xs text-slate-400">Current Gas SUV ({gasMpg} MPG)</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-200">
            ${annualGasCost.toLocaleString()}/yr
          </dd>
          <p className="mt-1 text-[11px] text-slate-500">Baseline annual fuel</p>
        </div>
        <div className="rounded-xl border border-sky-500/40 bg-sky-950/30 p-4">
          <dt className="text-xs text-sky-300">Volvo T8 Plug-In Hybrid</dt>
          <dd className="mt-1 text-2xl font-extrabold text-white">
            ${annualPhevCost.toLocaleString()}/yr
          </dd>
          <p className="mt-1 text-xs font-bold text-emerald-400">
            Save ~${phevAnnualSavings.toLocaleString()}/yr · Zero range anxiety
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4">
          <dt className="text-xs text-emerald-300">Full EV (VW ID.4 / Volvo EX40)</dt>
          <dd className="mt-1 text-2xl font-extrabold text-white">
            ${annualEvCost.toLocaleString()}/yr
          </dd>
          <p className="mt-1 text-xs font-bold text-emerald-400">
            Save ~${evAnnualSavings.toLocaleString()}/yr + $0 oil changes
          </p>
        </div>
      </dl>
    </div>
  );
}
