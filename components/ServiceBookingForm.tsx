"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Loader2, Wrench } from "lucide-react";

interface SlotItem {
  slotId: string;
  label: string;
  bayType: string;
  spotsRemaining: number;
}

interface MenuItem {
  readonly category: string;
  readonly name: string;
  readonly priceDollars: number;
  readonly durationMinutes: number;
  readonly brands: string;
  readonly bayType: string;
}

export function ServiceBookingForm({
  slots,
  menu,
}: {
  slots: SlotItem[];
  menu: readonly MenuItem[];
}) {
  const [serviceCategory, setServiceCategory] = useState(
    menu[0]?.category ?? "oil_maintenance"
  );
  const [preferredSlot, setPreferredSlot] = useState(slots[0]?.slotId ?? "");
  const [vehicleYear, setVehicleYear] = useState("2024");
  const [vehicleMake, setVehicleMake] = useState("GMC");
  const [vehicleModel, setVehicleModel] = useState("Sierra 1500");
  const [mileage, setMileage] = useState("24000");
  const [vin, setVin] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loanerRequested, setLoanerRequested] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    appointmentId: string;
    bayType: string;
    preferredSlot: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/service-appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCategory,
          preferredSlot,
          vehicleYear: Number(vehicleYear) || 2024,
          vehicleMake,
          vehicleModel,
          mileage: mileage ? Number(mileage) : undefined,
          vin: vin || undefined,
          customerName,
          email,
          phone,
          loanerRequested,
          notes: notes || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        appointmentId?: string;
        bayType?: string;
        preferredSlot?: string;
      };
      if (!res.ok) throw new Error(data.error || "Unable to book slot");
      setConfirmation({
        appointmentId: data.appointmentId || "CONFIRMED",
        bayType: data.bayType || "Factory Certified Bay",
        preferredSlot: data.preferredSlot || preferredSlot,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            24/7 Instant Bay Booking &amp; OEM Parts Desk
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Zero-wait automated scheduling directly into our Perrysburg service bays.
          </p>
        </div>
        <Wrench className="h-5 w-5 text-sky-600" />
      </div>

      {confirmation ? (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            <span>Service Bay Confirmed — {confirmation.appointmentId}</span>
          </div>
          <p className="mt-2 text-xs leading-5">
            Reserved <strong>{confirmation.bayType}</strong> for{" "}
            <strong>{confirmation.preferredSlot}</strong> at 26875 North Dixie
            Hwy, Perrysburg, OH. Confirmation sent to {email}.
          </p>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="mt-3 text-xs font-semibold text-emerald-800 underline"
          >
            Book another vehicle or parts pickup
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Service or OEM Parts Need
            </label>
            <select
              value={serviceCategory}
              onChange={(e) => setServiceCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {menu.map((m) => (
                <option key={m.category} value={m.category}>
                  {m.name} {m.priceDollars > 0 ? `($${m.priceDollars})` : "(Quote / Warranty)"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Live Open Service Bay Slot
            </label>
            <select
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {slots.map((s) => (
                <option key={s.slotId} value={s.slotId}>
                  {s.label} — {s.bayType} ({s.spotsRemaining} open)
                </option>
              ))}
            </select>
          </div>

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

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                VIN (Optional — speeds up OEM parts)
              </label>
              <input
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="17-char VIN"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Approx. Mileage
              </label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Full Name *
            </label>
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Morgan Reed"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="morgan@example.com"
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
                placeholder="(419) 555-0188"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={loanerRequested}
              onChange={(e) => setLoanerRequested(e.target.checked)}
              className="rounded border-slate-300"
            />
            Request complimentary loaner vehicle or Perrysburg shuttle (subject to availability)
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Part Numbers or Symptoms (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., OEM winter wiper blades, brake pad check, EV charging port check..."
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Locking In Service Bay...</span>
              </>
            ) : (
              <>
                <CalendarClock className="h-4 w-4" />
                <span>Confirm Automated Bay Appointment</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
