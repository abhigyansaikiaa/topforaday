"use client";

import { Sparkles } from "lucide-react";

const WORDS = [
  { text: "DISCOVERY", size: "text-4xl sm:text-6xl lg:text-7xl", circled: false },
  { text: "SPOTLIGHT", size: "text-5xl sm:text-7xl lg:text-8xl", circled: true },
  { text: "CLARITY", size: "text-4xl sm:text-6xl lg:text-7xl", circled: true },
  { text: "PRODUCTS", size: "text-5xl sm:text-7xl lg:text-8xl", circled: false },
  { text: "MAKERS", size: "text-3xl sm:text-5xl lg:text-6xl", circled: false },
  { text: "CURATION", size: "text-4xl sm:text-6xl lg:text-7xl", circled: false },
  { text: "DAILY", size: "text-5xl sm:text-7xl lg:text-8xl", circled: false },
  { text: "LAUNCHES", size: "text-3xl sm:text-5xl lg:text-6xl", circled: false },
  { text: "VISIBILITY", size: "text-4xl sm:text-6xl lg:text-7xl", circled: false },
  { text: "PRECISION", size: "text-3xl sm:text-5xl lg:text-6xl", circled: false },
  { text: "CRAFT", size: "text-4xl sm:text-6xl lg:text-7xl", circled: false },
  { text: "ARCHIVE", size: "text-3xl sm:text-5xl lg:text-6xl", circled: false },
  { text: "ORIGINAL", size: "text-5xl sm:text-7xl lg:text-8xl", circled: false },
  { text: "FOCUS", size: "text-3xl sm:text-5xl lg:text-6xl", circled: false },
  { text: "CONNECTED", size: "text-4xl sm:text-6xl lg:text-7xl", circled: false },
];

export function WordCloudManifesto() {
  return (
    <section className="relative bg-white py-24 sm:py-32 px-4 sm:px-8 border-y border-[#D8D8D5] overflow-hidden">
      <div className="max-w-[1380px] mx-auto relative">
        <div className="flex items-center justify-between mb-10 font-mono text-xs text-[#222222]">
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <span>MANIFESTO_01</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 checker-block opacity-75" />
            <Sparkles className="w-4 h-4 text-[#111111]" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-24 rounded-full bg-gradient-to-b from-white via-[#F2F2F0] to-[#D8D8D5] shadow-[0_20px_40px_rgba(17,17,17,0.12),inset_0_4px_12px_rgba(255,255,255,1)] border border-[#D8D8D5] rotate-[-8deg] z-10 pointer-events-none opacity-65"
        />

        <div className="relative z-20 flex flex-wrap items-baseline justify-center gap-x-4 sm:gap-x-7 gap-y-2 sm:gap-y-3 py-6">
          {WORDS.map((w, idx) => (
            <span
              key={w.text}
              className={`relative font-display uppercase tracking-[-0.02em] leading-[0.95] text-[#111111] select-none ${
                w.size
              } ${idx % 3 === 1 ? "translate-y-1" : ""}`}
            >
              {w.text}
              {w.circled && (
                <svg
                  viewBox="0 0 220 80"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute -inset-x-3 -inset-y-2 w-[calc(100%+24px)] h-[calc(100%+16px)] pointer-events-none"
                >
                  <ellipse
                    cx="110"
                    cy="40"
                    rx="104"
                    ry="34"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    transform="rotate(-2 110 40)"
                  />
                </svg>
              )}
              {idx % 5 === 0 && (
                <span
                  aria-hidden="true"
                  className="inline-block ml-2 align-middle font-mono text-xs text-[#2563EB]"
                >
                  +
                </span>
              )}
            </span>
          ))}
        </div>

        <div className="max-w-2xl mx-auto text-center mt-16 sm:mt-20 pt-10 border-t border-[#D8D8D5]">
          <h2 className="font-display text-3xl sm:text-5xl uppercase tracking-[-0.015em] text-[#111111] mb-4">
            Great products deserve more than a crowded feed.
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#555555] leading-relaxed mb-6">
            Top for a day gives one selected product the full homepage spotlight
            for 24 hours, helping independent makers reach people who care about
            what they build.
          </p>
          <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#222222]">
            DISCOVERY / CURATION / DAILY SPOTLIGHT / ARCHIVE
          </div>
        </div>
      </div>
    </section>
  );
}
