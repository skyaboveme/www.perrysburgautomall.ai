"use client";

import { useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Send,
} from "lucide-react";
import type { LeadType } from "@/lib/types";

interface LeadCaptureFormProps {
  vin?: string;
  vehicleTitle?: string;
  dealershipId: string;
  dealershipName: string;
  dealerOutboundUrl?: string;
  defaultLeadType?: LeadType;
}

const LEAD_TYPE_LABELS: Array<{ value: LeadType; label: string }> = [
  { value: "availability", label: "Check Availability" },
  { value: "test_drive", label: "Schedule Test Drive" },
  { value: "eprice", label: "Get Instant E-Price" },
  { value: "trade_in", label: "Value My Trade" },
  { value: "fleet", label: "Commercial / Fleet" },
];

export function LeadCaptureForm({
  vin,
  vehicleTitle,
  dealershipId,
  dealershipName,
  dealerOutboundUrl,
  defaultLeadType = "availability",
}: LeadCaptureFormProps) {
  const [leadType, setLeadType] = useState<LeadType>(defaultLeadType);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    leadId: string;
    routedTo: string;
    crmEmail: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vin,
          dealershipId,
          leadType,
          firstName,
          lastName,
          email,
          phone: phone || undefined,
          preferredDate: preferredDate || undefined,
          comments: comments || undefined,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        leadId?: string;
        routedTo?: string;
        crmEmail?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "Unable to submit request");
      }

      setResult({
        leadId: data.leadId || "CONFIRMED",
        routedTo: data.routedTo || dealershipName,
        crmEmail: data.crmEmail || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Connect with {dealershipName}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Direct ADF/XML routing to the dealership sales team — no call center.
          </p>
        </div>
        <CalendarCheck className="h-6 w-6 shrink-0 text-sky-600" />
      </div>

      {result ? (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            <span>Inquiry Routed to {result.routedTo}</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-emerald-900">
            Your ADF/XML lead (Ref:{" "}
            <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">
              {result.leadId}
            </code>
            ) has been logged and queued for{" "}
            <span className="font-semibold">{result.crmEmail}</span>. A
            Perrysburg Auto Mall specialist will confirm availability shortly.
          </p>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setComments("");
            }}
            className="mt-3 text-xs font-semibold text-emerald-800 underline"
          >
            Send another question
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Intent Selector */}
          <div className="flex flex-wrap gap-1.5">
            {LEAD_TYPE_LABELS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setLeadType(item.value)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  leadType === item.value
                    ? "bg-slate-950 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                First Name *
              </label>
              <input
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Jordan"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Last Name *
              </label>
              <input
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Miller"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jordan@example.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(419) 555-0142"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Preferred Day
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Questions or Trade-In Details
            </label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder={
                vehicleTitle
                  ? `I'd like to confirm availability on the ${vehicleTitle}...`
                  : "Tell us which models you'd like to compare back-to-back..."
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-sky-500 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Routing to {dealershipName}...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>
                  {
                    LEAD_TYPE_LABELS.find((l) => l.value === leadType)?.label
                  }
                </span>
              </>
            )}
          </button>
        </form>
      )}

      {dealerOutboundUrl && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <a
            href={dealerOutboundUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            <span>View Original Listing on {dealershipName}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
