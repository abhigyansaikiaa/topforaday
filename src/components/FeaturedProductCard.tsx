"use client";

import { useEffect, useState } from "react";
import { formatUsd, useAuction } from "./AuctionProvider";
import { scrollToBidForm } from "./OutbidHeader";

function getUtcMidnightCountdown(): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const now = new Date();
  const nextMidnightUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  const diffSeconds = Math.max(
    0,
    Math.floor((nextMidnightUtc - now.getTime()) / 1000)
  );
  return {
    hours: String(Math.floor(diffSeconds / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, "0"),
    seconds: String(diffSeconds % 60).padStart(2, "0"),
  };
}

export function FeaturedProductCard() {
  const { featuredProduct, highestBid } = useAuction();
  const [showDetails, setShowDetails] = useState(false);
  const [countdown, setCountdown] = useState({
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const initId = setTimeout(() => {
      setCountdown(getUtcMidnightCountdown());
    }, 0);
    const intervalId = setInterval(() => {
      setCountdown(getUtcMidnightCountdown());
    }, 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(intervalId);
    };
  }, []);

  return (
    <section aria-label="Current featured product">
      <div className="bg-white border border-[#E5E5E0] border-t-2 border-t-[#111111] rounded-[12px] p-5 sm:p-6 transition-transform duration-150 hover:-translate-y-0.5">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#E5E5E0]">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-semibold bg-[#D97706]/15 text-[#B45309] border border-[#D97706]/40 rounded-[6px]">
              #1
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] font-medium">
              CURRENT FEATURED PRODUCT: {featuredProduct.productName.toUpperCase()}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#6B6B6B]">
            ENDS AT MIDNIGHT UTC
          </span>
        </div>

        {/* Middle + Right Amount (stacks on mobile with amount on top) */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-4xl sm:text-5xl text-[#111111] leading-none tracking-[-0.01em]">
              {featuredProduct.productName}
            </h1>
            <p className="text-sm font-medium text-[#111111] mt-2">
              {featuredProduct.tagline}
            </p>
            <p className="text-sm text-[#6B6B6B] leading-relaxed mt-1.5 line-clamp-2">
              {featuredProduct.description}
            </p>

            {/* Bottom Meta Row */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-4 text-xs text-[#6B6B6B] font-mono">
              <span className="px-2 py-0.5 text-[11px] border border-[#111111] text-[#111111] rounded-[6px]">
                {featuredProduct.category}
              </span>
              <span>{featuredProduct.domain}</span>
              <span>·</span>
              <span>{featuredProduct.timeAgo}</span>
              <span>·</span>
              <span>
                {featuredProduct.clicks.toLocaleString("en-US")} clicks
              </span>
              <span>·</span>
              <button
                type="button"
                onClick={() => setShowDetails((prev) => !prev)}
                className="text-[#111111] underline underline-offset-2 hover:text-[#2563EB] cursor-pointer"
              >
                {showDetails ? "hide details" : "see details"}
              </button>
            </div>

            {showDetails && (
              <div className="mt-3 p-3 bg-[#F2F2F0] border border-[#E5E5E0] rounded-[8px] text-xs text-[#111111] space-y-1">
                <div className="font-mono text-[11px] text-[#6B6B6B]">
                  URL: {featuredProduct.url}
                </div>
                <p>{featuredProduct.description}</p>
              </div>
            )}
          </div>

          {/* Right Side: Highest Bid + UTC Countdown + Place a Bid */}
          <div className="order-first sm:order-none sm:text-right sm:pl-6 sm:border-l sm:border-[#E5E5E0] shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between gap-3 pb-4 sm:pb-0 border-b sm:border-b-0 border-[#E5E5E0]">
            <div>
              <div
                data-testid="hero-highest-bid"
                className="font-display text-5xl sm:text-6xl text-[#2563EB] leading-none"
              >
                {formatUsd(highestBid)}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6B6B6B] mt-1">
                CURRENT HIGHEST BID
              </div>
              <div
                aria-live="off"
                className="font-mono text-xs sm:text-sm font-medium text-[#2563EB] mt-1.5"
              >
                {countdown.hours}h {countdown.minutes}m {countdown.seconds}s
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToBidForm}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium px-4 py-2.5 rounded-[8px] transition-colors cursor-pointer sm:w-full"
            >
              Place a Bid
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
