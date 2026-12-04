"use client";

import { useEffect, useState } from "react";
import { formatUsd, useAuction } from "./AuctionProvider";

function formatClockUtc(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} UTC`;
}

export function LiveBidFeedSection() {
  const {
    activeTab,
    bids,
    yesterdayBids,
    allTimeBids,
    highestBid,
    nextMinimumBid,
    prefillEntry,
  } = useAuction();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [liveClock, setLiveClock] = useState<string>("LIVE");

  useEffect(() => {
    const initId = setTimeout(() => {
      setLiveClock(formatClockUtc(new Date()));
    }, 0);
    const intervalId = setInterval(() => {
      setLiveClock(formatClockUtc(new Date()));
    }, 30_000);

    return () => {
      clearTimeout(initId);
      clearInterval(intervalId);
    };
  }, []);

  const displayedBids =
    activeTab === "yesterday"
      ? yesterdayBids
      : activeTab === "all-time"
      ? allTimeBids
      : bids;

  const topDisplayedBid =
    displayedBids.length > 0 ? displayedBids[0].amount : highestBid;

  return (
    <section id="live-bid-feed" aria-label="Recent auction activity">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#111111] font-semibold">
              RECENT AUCTION ACTIVITY
            </h2>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#111111]">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              <span>LIVE</span>
              <span className="text-[#6B6B6B]">· {liveClock}</span>
            </span>
          </div>
          <p className="font-mono text-[10px] text-[#6B6B6B] uppercase mt-0.5">
            DEMONSTRATION DATA, SIMULATED LIVE BID FEED
          </p>
        </div>

        <span className="font-mono text-xs text-[#6B6B6B]">
          TOP BID:{" "}
          <strong className="text-[#111111]">
            {formatUsd(activeTab === "today" ? highestBid : topDisplayedBid)} USD
          </strong>
        </span>
      </div>

      <div className="bg-white border border-[#E5E5E0] rounded-[12px] divide-y divide-[#E5E5E0]">
        {displayedBids.map((bid, index) => {
          const rank = index + 1;
          const isTopThree = rank <= 3;
          const isExpanded = expandedId === bid.id;

          return (
            <div
              key={bid.id}
              className={`px-4 sm:px-5 hover:bg-[#F7F7F5] transition-colors ${
                isTopThree ? "py-4 sm:py-5" : "py-3"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Left Rank */}
                <div className="w-8 shrink-0 pt-0.5">
                  <span
                    className={`font-display leading-none ${
                      isTopThree ? "text-2xl sm:text-3xl" : "text-lg"
                    } ${rank === 1 ? "text-[#B45309]" : "text-[#111111]"}`}
                  >
                    #{rank}
                  </span>
                </div>

                {/* Middle Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm sm:text-base font-semibold text-[#111111]">
                      {bid.productName}
                    </span>
                    {bid.origin === "user" && (
                      <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 border border-[#2563EB] text-[#2563EB] rounded-[4px]">
                        YOUR BID
                      </span>
                    )}
                    {bid.origin === "rival" && (
                      <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 bg-[#111111] text-white rounded-[4px]">
                        SIMULATED RIVAL
                      </span>
                    )}
                    <span className="text-xs text-[#111111] truncate">
                      — {bid.tagline}
                    </span>
                  </div>

                  {isTopThree && (
                    <p className="text-xs text-[#6B6B6B] leading-relaxed mt-1 line-clamp-2">
                      {bid.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2 font-mono text-[11px] text-[#6B6B6B]">
                    <span className="px-1.5 py-0.5 border border-[#111111] text-[#111111] rounded-[4px] text-[10px]">
                      {bid.category}
                    </span>
                    <span>{bid.timeAgo}</span>
                    <span>·</span>
                    <span>{bid.domain}</span>
                    <span>·</span>
                    <span>{bid.clicks.toLocaleString("en-US")} clicks</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : bid.id)
                      }
                      className="text-[#111111] underline underline-offset-2 hover:text-[#2563EB] cursor-pointer"
                    >
                      {isExpanded ? "hide details" : "see details"}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => prefillEntry(bid)}
                      className="text-[#2563EB] font-medium hover:underline cursor-pointer"
                    >
                      Bid {formatUsd(nextMinimumBid)}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-2.5 p-2.5 bg-[#F2F2F0] border border-[#E5E5E0] rounded-[8px] text-xs text-[#111111] space-y-1">
                      <div className="font-mono text-[11px] text-[#6B6B6B]">
                        {bid.url} · Submitted at {bid.timestamp}
                      </div>
                      <p>{bid.description}</p>
                    </div>
                  )}
                </div>

                {/* Right Bid Amount */}
                <div className="shrink-0 text-right">
                  <span
                    className={`font-display leading-none ${
                      isTopThree
                        ? "text-2xl sm:text-3xl text-[#111111]"
                        : "text-xl text-[#111111]"
                    }`}
                  >
                    {formatUsd(bid.amount)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
