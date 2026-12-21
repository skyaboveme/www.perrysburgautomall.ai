"use client";

import { useState } from "react";
import { MessageSquareText, Sparkles, X } from "lucide-react";
import { AiConciergeWidget } from "./AiConciergeWidget";

export function FloatingAiChat() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Bottom-right floating pill matching perrysburgautomall.com's teal "Let's chat" widget */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#0B4B6C] px-5 py-3 text-sm font-bold text-white shadow-xl ring-2 ring-white/20 transition hover:scale-[1.02] hover:bg-[#093C57]"
        >
          <MessageSquareText className="h-4 w-4 text-[#FF9B5E]" />
          <span>AI Car Finder</span>
        </button>
      )}

      {/* Slide-over AI Concierge Panel */}
      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[94vw] max-w-md shadow-2xl">
          <div className="mb-1.5 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 rounded-full bg-black px-3 py-1 text-xs font-bold text-white shadow hover:bg-[#F36F21]"
            >
              <Sparkles className="h-3 w-3" />
              <span>Close AI</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <AiConciergeWidget compact />
        </div>
      )}
    </>
  );
}
