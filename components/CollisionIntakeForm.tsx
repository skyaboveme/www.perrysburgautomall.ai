"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert, Truck } from "lucide-react";

type IntakeMode = "b2c_driver" | "b2b_adjuster" | "tow_emergency";

export function CollisionIntakeForm() {
  const [intakeType, setIntakeType] = useState<IntakeMode>("b2c_driver");
  const [insuranceCarrier, setInsuranceCarrier] = useState("");
  const [claimNumber, setClaimNumber] = useState("");
  const [adjusterName, setAdjusterName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleYear, setVehicleYear] = useState("2025");
  const [vehicleMake, setVehicleMake] = useState("Volvo");
  const [vehicleModel, setVehicleModel] = useState("XC90 Recharge");
  const [vin, setVin] = useState("");
  const [isEvOrHybrid, setIsEvOrHybrid] = useState(true);
  const [drivable, setDrivable] = useState(true);
  const [needsTow, setNeedsTow] = useState(false);
  const [damageArea, setDamageArea] = useState("Front Bumper / Radar Sensor");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    estimateId: string;
    priorityTier: string;
    slaMinutes: number;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/collision-estimates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intakeType,
          insuranceCarrier: insuranceCarrier || undefined,
          claimNumber: claimNumber || undefined,
          adjusterName: adjusterName || undefined,
          customerName,
          email,
          phone,
          vehicleYear: Number(vehicleYear) || 2025,
          vehicleMake,
          vehicleModel,
          vin: vin || undefined,
          isEvOrHybrid,
          drivable: intakeType === "tow_emergency" ? false : drivable,
          needsTow: intakeType === "tow_emergency" ? true : needsTow,
          damageArea,
          notes: notes || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        estimateId?: string;
        priorityTier?: string;
        slaMinutes?: number;
      };
      if (!res.ok) throw new Error(data.error || "Unable to submit intake");
      setResult({
        estimateId: data.estimateId || "RECEIVED",
        priorityTier: data.priorityTier || "standard",
        slaMinutes: data.slaMinutes || 30,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-pam-serif text-xl font-bold text-black">
            Schedule Estimate · Adjuster Fast-Track · Towing
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Free estimates, 43+ insurance carriers, on-site rentals &amp; EV/Volvo priority.
          </p>
        </div>
        <ShieldAlert className="h-6 w-6 text-[#F26926]" />
      </div>

      {/* Mode Switcher */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { id: "b2c_driver", label: "Schedule Estimate" },
          { id: "b2b_adjuster", label: "Insurance Adjuster" },
          { id: "tow_emergency", label: "Tow-In / Stranded" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setIntakeType(tab.id as IntakeMode);
              if (tab.id === "tow_emergency") {
                setNeedsTow(true);
                setDrivable(false);
              }
            }}
            className={`rounded-full px-3 py-2 text-xs font-bold transition ${
              intakeType === tab.id
                ? "bg-[#AA491A] text-white"
                : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {result ? (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            <span>Collision Intake Logged — {result.estimateId}</span>
          </div>
          <p className="mt-2 text-xs leading-5">
            Assigned Priority Tier:{" "}
            <strong className="uppercase">{result.priorityTier.replace(/_/g, " ")}</strong>.
            Our OEM-Certified Estimator desk responds within{" "}
            <strong>{result.slaMinutes} minutes</strong> during operating hours.
          </p>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="mt-3 text-xs font-semibold text-emerald-800 underline"
          >
            Submit another claim or estimate
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Insurance Carrier
              </label>
              <input
                value={insuranceCarrier}
                onChange={(e) => setInsuranceCarrier(e.target.value)}
                placeholder="State Farm, Progressive, Erie..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Claim # {intakeType === "b2b_adjuster" ? "*" : "(Optional)"}
              </label>
              <input
                required={intakeType === "b2b_adjuster"}
                value={claimNumber}
                onChange={(e) => setClaimNumber(e.target.value)}
                placeholder="CLM-4920184"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {intakeType === "b2b_adjuster" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Adjuster / Appraiser Name *
              </label>
              <input
                required
                value={adjusterName}
                onChange={(e) => setAdjusterName(e.target.value)}
                placeholder="Dana Brooks (Regional Adjuster)"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Year *
              </label>
              <input
                required
                type="number"
                value={vehicleYear}
                onChange={(e) => setVehicleYear(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Make *
              </label>
              <input
                required
                value={vehicleMake}
                onChange={(e) => setVehicleMake(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Model *
              </label>
              <input
                required
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Primary Damage Area *
              </label>
              <input
                required
                value={damageArea}
                onChange={(e) => setDamageArea(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                VIN (Recommended for OEM parts)
              </label>
              <input
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="17-char VIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isEvOrHybrid}
                onChange={(e) => setIsEvOrHybrid(e.target.checked)}
              />
              EV / Plug-In Hybrid (High-Voltage Bay)
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={needsTow}
                onChange={(e) => setNeedsTow(e.target.checked)}
              />
              Needs Priority Tow to Perrysburg Campus
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Contact Name *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Casey Patel"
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
                placeholder="casey@example.com"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone *
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(419) 555-0120"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Incident / Calibration / Rental Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Location if needing tow, ADAS warning lights, or adjuster direct-upload instructions..."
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F26926] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#AA491A] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting Priority Intake...</span>
              </>
            ) : (
              <>
                <Truck className="h-4 w-4" />
                <span>
                  {intakeType === "tow_emergency"
                    ? "Dispatch Tow & Priority Collision Intake"
                    : intakeType === "b2b_adjuster"
                    ? "Submit B2B Adjuster Fast-Track Claim"
                    : "Request OEM-Certified Collision Estimate"}
                </span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
