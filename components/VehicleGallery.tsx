"use client";

import { useState } from "react";
import type { VehicleMedia } from "@/lib/types";

export function VehicleGallery({
  media,
  fallbackUrl,
  title,
}: {
  media: VehicleMedia[];
  fallbackUrl: string;
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const items =
    media.length > 0
      ? media
      : [
          {
            id: "fallback",
            vin: "",
            sourceUrl: fallbackUrl,
            sortOrder: 0,
            aiAltText: title,
            angleTag: "exterior-front",
          },
        ];

  const active = items[activeIndex] ?? items[0];
  const activeSrc = failedUrls[active.sourceUrl] ? fallbackUrl : active.sourceUrl;

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-950 shadow-sm">
        <img
          src={activeSrc}
          alt={active.aiAltText || title}
          onError={() =>
            setFailedUrls((prev) => ({ ...prev, [active.sourceUrl]: true }))
          }
          className="aspect-[16/10] w-full object-cover"
        />
      </div>

      {items.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5">
          {items.slice(0, 4).map((m, idx) => {
            const thumbSrc = failedUrls[m.sourceUrl] ? fallbackUrl : m.sourceUrl;
            const isActive = idx === activeIndex;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`overflow-hidden rounded-md border-2 bg-neutral-900 transition ${
                  isActive
                    ? "border-[#F36F21] ring-2 ring-[#F36F21]/30"
                    : "border-neutral-200 opacity-80 hover:opacity-100"
                }`}
              >
                <img
                  src={thumbSrc}
                  alt={m.aiAltText || `${title} photo ${idx + 1}`}
                  onError={() =>
                    setFailedUrls((prev) => ({ ...prev, [m.sourceUrl]: true }))
                  }
                  className="aspect-[16/10] w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
