"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bot, Loader2, Send, Sparkles, User } from "lucide-react";
import type { AssistantResponse, AssistantVehicleCard } from "@/lib/ai/assistant";

interface ChatEntry {
  role: "user" | "assistant";
  content: string;
  vehicles?: AssistantVehicleCard[];
  modelUsed?: string;
}

interface AiConciergeWidgetProps {
  contextVin?: string;
  contextTitle?: string;
  initialPrompts?: string[];
  compact?: boolean;
}

const DEFAULT_PROMPTS = [
  "Best AWD SUVs under $35k for Toledo winters",
  "Compare 3-row family SUVs: GMC Acadia vs VW Atlas vs Volvo XC90",
  "Show me electric & plug-in hybrid SUVs in stock",
  "Used 4WD pickup trucks ready to tow",
];

export function AiConciergeWidget({
  contextVin,
  contextTitle,
  initialPrompts,
  compact = false,
}: AiConciergeWidgetProps) {
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      role: "assistant",
      content: contextTitle
        ? `Ask me anything about this **${contextTitle}** — specs, winter AWD performance, monthly payment estimates, or how it compares to other Buick, GMC, Volkswagen, and Volvo vehicles in stock on our Perrysburg campus.`
        : "Hi! I'm the **PerrysburgAutoMall.AI Concierge**. I search live inventory across Cronin Buick GMC, Volkswagen of Perrysburg, Volvo Cars of Perrysburg, and our Pre-Owned Center. Tell me your budget, seating needs, or driving goals!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [prompts, setPrompts] = useState<string[]>(
    initialPrompts ??
      (contextTitle
        ? [
            `Estimate monthly payment on this ${contextTitle.split(" ").slice(1, 3).join(" ")}`,
            "How does this handle Perrysburg & Toledo winters?",
            "Show me similar in-stock vehicles on campus",
          ]
        : DEFAULT_PROMPTS)
  );

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ];
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
          contextVin,
        }),
      });
      const data = (await res.json()) as AssistantResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Assistant error");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          vehicles: data.vehicles,
          modelUsed: data.modelUsed,
        },
      ]);
      if (data.suggestedPrompts?.length) {
        setPrompts(data.suggestedPrompts);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I couldn't reach the live inventory engine just now. Please try again or browse our full unified inventory page.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="ai-concierge"
      className={`overflow-hidden rounded-xl border border-neutral-800 bg-[#141414] text-white shadow-xl ${
        compact ? "" : "ring-1 ring-[#F36F21]/30"
      }`}
    >
      <div className="flex items-center justify-between border-b border-neutral-800 bg-gradient-to-r from-black via-[#141414] to-[#0B4B6C]/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F36F21]/20 text-[#FF9B5E] ring-1 ring-[#F36F21]/40">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-pam-serif text-sm font-bold text-white sm:text-base">
              PerrysburgAutoMall.AI Virtual Concierge
            </h2>
            <p className="text-xs text-neutral-300">
              Live Buick · GMC · VW · Volvo · Service, Collision &amp; Section 179
            </p>
          </div>
        </div>
        <span className="hidden rounded-sm bg-[#F36F21] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white sm:inline-flex">
          Live Stock
        </span>
      </div>

      {/* Chat Thread */}
      <div
        className={`space-y-4 overflow-y-auto p-5 ${
          compact ? "max-h-[420px]" : "max-h-[520px]"
        }`}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
                <Bot className="h-4 w-4" />
              </div>
            )}

            <div
              className={`max-w-[88%] space-y-3 ${
                msg.role === "user" ? "items-end" : ""
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-[#F36F21] font-semibold text-white"
                    : "border border-neutral-800 bg-[#1F1F1F] text-neutral-100"
                }`}
              >
                {msg.content.replace(/\*\*/g, "")}
              </div>

              {msg.vehicles && msg.vehicles.length > 0 && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {msg.vehicles.map((v) => (
                    <Link
                      key={v.vin}
                      href={`/vehicles/${v.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-2.5 transition hover:border-sky-500/60 hover:bg-slate-800/80"
                    >
                      <img
                        src={v.imageUrl}
                        alt={v.title}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-white group-hover:text-sky-300">
                          {v.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs">
                          <span className="font-extrabold text-sky-400">
                            {v.price}
                          </span>
                          <span className="text-slate-400">· {v.drivetrain}</span>
                          <span className="text-slate-400">· {v.mileage}</span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{v.dealershipName}</span>
                          <span className="inline-flex items-center gap-0.5 text-sky-400">
                            Details <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {msg.modelUsed && (
                <div className="text-[10px] text-slate-500">
                  Engine: {msg.modelUsed} · Verified VINs only
                </div>
              )}
            </div>

            {msg.role === "user" && (
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-200">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-sky-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Searching live Perrysburg Auto Mall inventory...</span>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="border-t border-slate-800/80 bg-slate-900/60 px-5 py-3">
        <div className="flex flex-wrap gap-1.5">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={loading}
              className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-sky-500/60 hover:text-white"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="mt-3 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask: 'AWD SUV under $32k' or 'Compare Sierra 1500 vs F-150'..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#F36F21] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#D95B14] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </form>
      </div>
    </section>
  );
}
