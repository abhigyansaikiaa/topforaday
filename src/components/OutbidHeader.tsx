"use client";

import { Crown } from "lucide-react";
import { useAuction, type LeaderboardTab } from "./AuctionProvider";

const TABS: { id: LeaderboardTab; label: string }[] = [
  { id: "all-time", label: "All-time" },
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
];

export function scrollToBidForm() {
  const target = document.getElementById("bid-form");
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const nameInput = document.getElementById("auction-product-name");
  if (nameInput instanceof HTMLInputElement) {
    setTimeout(() => nameInput.focus({ preventScroll: true }), 300);
  }
}

export function OutbidHeader() {
  const { activeTab, setActiveTab, bidInput, setBidInput, quickUrl, setQuickUrl } =
    useAuction();

  return (
    <header className="sticky top-0 z-40 bg-[#F2F2F0] border-b border-[#E5E5E0]">
      <div className="max-w-[720px] mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Left: Brand + small black crown */}
        <a
          href="#top"
          className="flex items-center gap-1.5 text-[#111111] font-semibold text-sm tracking-tight shrink-0"
        >
          <Crown className="w-4 h-4 text-[#111111]" strokeWidth={2} />
          <span>Top for a day</span>
        </a>

        {/* Centre: All-time / Today / Yesterday */}
        <nav
          aria-label="Auction timeframe"
          className="flex items-center gap-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#111111] text-white"
                    : "text-[#6B6B6B] hover:text-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Visitors + Blue Place a Bid */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline font-mono text-[11px] text-[#6B6B6B]">
            1,247 visitors today
          </span>
          <button
            type="button"
            onClick={scrollToBidForm}
            className="hidden sm:inline-flex bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium px-3.5 py-1.5 rounded-[8px] transition-colors cursor-pointer"
          >
            Place a Bid
          </button>
        </div>
      </div>

      {/* Quick Bid Entry Row — Sticky under header (and sticky on mobile) */}
      <div className="border-t border-[#E5E5E0] bg-white">
        <div className="max-w-[720px] mx-auto px-4 py-2 flex items-center gap-2">
          <input
            type="url"
            aria-label="Quick product URL"
            value={quickUrl}
            onChange={(e) => setQuickUrl(e.target.value)}
            placeholder="https://yourproduct.com"
            className="flex-1 min-w-0 bg-[#F2F2F0] border border-[#E5E5E0] focus:border-[#111111] focus:outline-none px-2.5 py-1.5 text-xs text-[#111111] placeholder:text-[#6B6B6B] rounded-[8px]"
          />
          <div className="relative w-20 shrink-0">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#6B6B6B]">
              $
            </span>
            <input
              type="number"
              aria-label="Quick bid amount"
              min={1}
              step={1}
              value={bidInput}
              onChange={(e) => setBidInput(e.target.value)}
              className="w-full bg-[#F2F2F0] border border-[#E5E5E0] focus:border-[#111111] focus:outline-none pl-5 pr-2 py-1.5 font-mono text-xs font-semibold text-[#111111] rounded-[8px]"
            />
          </div>
          <button
            type="button"
            onClick={scrollToBidForm}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium px-3 py-1.5 rounded-[8px] transition-colors cursor-pointer shrink-0"
          >
            Place a Bid
          </button>
        </div>
      </div>
    </header>
  );
}
