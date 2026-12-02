"use client";

import { VERIFIED_METRICS } from "@/lib/site-config";

const METRICS = [
  {
    key: "dailyReach" as const,
    label: "DAILY REACH",
    desc: "Measures unique visitors exploring each 24-hour homepage spotlight.",
  },
  {
    key: "spotlightsRun" as const,
    label: "SPOTLIGHTS RUN",
    desc: "Tracks total daily features published and preserved in the archive.",
  },
  {
    key: "clickThrough" as const,
    label: "OUTBOUND VISITS",
    desc: "Measures direct visits sent from Top for a day to featured maker websites.",
  },
];

export function MetricsSection() {
  return (
    <section className="bg-white py-24 sm:py-32 px-4 sm:px-8 border-b border-[#D8D8D5]">
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-16">
          <div>
            <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-2">
              PLATFORM INDICATORS
            </span>
            <h2 className="font-display text-5xl sm:text-7xl uppercase tracking-[-0.02em] text-[#111111] leading-none">
              MEASURE WHAT MATTERS
            </h2>
          </div>
          <span className="font-mono text-xs text-[#292929]">
            TRANSPARENT SPOTLIGHT METRICS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#111111] border border-[#111111]">
          {METRICS.map((item, idx) => {
            const value = VERIFIED_METRICS ? VERIFIED_METRICS[item.key] : null;
            return (
              <div
                key={item.key}
                className="p-8 sm:p-10 flex flex-col justify-between gap-8"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#2563EB]">
                      0{idx + 1}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#111111]" />
                  </div>

                  <h3 className="font-display text-4xl sm:text-5xl uppercase text-[#111111] leading-none mb-4">
                    {item.label}
                  </h3>

                  {value && (
                    <div className="font-mono text-2xl text-[#2563EB] mb-3 tabular-nums">
                      {value}
                    </div>
                  )}
                </div>

                <p className="font-sans text-sm text-[#555555] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
