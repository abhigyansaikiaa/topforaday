"use client";

import { formatUsd } from "./AuctionProvider";

const PAST_WINNERS = [
  {
    date: "Dec 03",
    product: "SheetForge",
    domain: "sheetforge.io",
    winningBid: 64,
    clicks: 54120,
  },
  {
    date: "Dec 02",
    product: "PromptDock",
    domain: "promptdock.ai",
    winningBid: 210,
    clicks: 118420,
  },
  {
    date: "Dec 01",
    product: "InvoiceMint",
    domain: "invoicemint.com",
    winningBid: 165,
    clicks: 94310,
  },
];

export function PastWinnersSection() {
  return (
    <section aria-label="Past winners">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6B6B]">
          PAST WINNERS
        </h2>
        <span className="font-mono text-[11px] text-[#6B6B6B]">
          PREVIOUS 24H SPOTLIGHTS
        </span>
      </div>

      <div className="bg-white border border-[#E5E5E0] rounded-[12px] divide-y divide-[#E5E5E0] opacity-75">
        {PAST_WINNERS.map((winner) => (
          <div
            key={winner.date}
            className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-[#F7F7F5] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-xs text-[#6B6B6B] w-14 shrink-0">
                {winner.date}
              </span>
              <div className="min-w-0">
                <span className="text-sm font-semibold text-[#111111]">
                  {winner.product}
                </span>
                <span className="ml-2 font-mono text-xs text-[#6B6B6B]">
                  {winner.domain}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="font-mono text-xs text-[#6B6B6B]">
                {winner.clicks.toLocaleString("en-US")} clicks
              </span>
              <span className="font-display text-xl text-[#111111] leading-none">
                {formatUsd(winner.winningBid)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
