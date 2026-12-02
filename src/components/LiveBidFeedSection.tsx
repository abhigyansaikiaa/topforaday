"use client";

import { formatUsd, useAuction } from "./AuctionProvider";

export function LiveBidFeedSection() {
  const { bids, highestBid } = useAuction();

  return (
    <section
      id="live-bid-feed"
      className="bg-[#F2F2F0] py-12 sm:py-16 px-4 sm:px-8 border-b border-[#D8D8D5]"
    >
      <div className="max-w-[920px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="font-mono text-[11px] text-[#2563EB] tracking-[0.14em] uppercase block mb-1.5">
              DEMONSTRATION DATA — SIMULATED LIVE BID FEED
            </span>
            <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-[-0.02em] text-[#111111] leading-none">
              RECENT AUCTION ACTIVITY
            </h3>
          </div>
          <span className="font-mono text-xs text-[#555555]">
            TOP BID:{" "}
            <strong className="text-[#111111]">
              {formatUsd(highestBid)}
            </strong>{" "}
            USD
          </span>
        </div>

        <div className="bg-white border border-[#111111] divide-y divide-[#D8D8D5]">
          {bids.map((bid, index) => {
            const isLeader = index === 0;
            return (
              <div
                key={bid.id}
                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  isLeader ? "bg-[#F2F2F0]/60" : ""
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[11px] text-[#777777] w-6">
                    #{index + 1}
                  </span>
                  <span className="font-sans text-sm font-semibold text-[#111111]">
                    {bid.bidderName}
                  </span>
                  {bid.origin === "user" && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 border border-[#2563EB] text-[#2563EB]">
                      YOUR BID
                    </span>
                  )}
                  {bid.origin === "rival" && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 border border-[#111111] bg-[#111111] text-white">
                      SIMULATED DEMO RIVAL
                    </span>
                  )}
                  {bid.origin === "sample" && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 border border-[#D8D8D5] text-[#555555]">
                      DEMO SAMPLE
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 pl-8 sm:pl-0">
                  <span className="font-mono text-xs text-[#555555]">
                    {bid.timestamp}
                  </span>
                  <span className="font-display text-2xl text-[#111111] leading-none">
                    {formatUsd(bid.amount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="font-mono text-[11px] text-[#777777] mt-3">
          Sample bidders and rival activity are simulated client-side for
          demonstration purposes.
        </p>
      </div>
    </section>
  );
}
