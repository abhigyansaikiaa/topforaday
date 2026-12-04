"use client";

import { AuctionProvider } from "@/components/AuctionProvider";
import { OutbidHeader, scrollToBidForm } from "@/components/OutbidHeader";
import { FeaturedProductCard } from "@/components/FeaturedProductCard";
import { BidFormSection } from "@/components/BidFormSection";
import { LiveBidFeedSection } from "@/components/LiveBidFeedSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { PastWinnersSection } from "@/components/PastWinnersSection";
import { MinimalFooter } from "@/components/MinimalFooter";

export default function HomePage() {
  return (
    <AuctionProvider>
      <div id="top" className="min-h-screen bg-[#F2F2F0] text-[#111111]">
        <OutbidHeader />

        <main className="max-w-[720px] mx-auto px-4 pt-6 pb-8 space-y-6">
          <FeaturedProductCard />

          <BidFormSection />

          <LiveBidFeedSection />

          <HowItWorksSection />

          <PastWinnersSection />

          <MinimalFooter />
        </main>

        {/* Mobile Sticky Place a Bid Button */}
        <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40">
          <button
            type="button"
            onClick={scrollToBidForm}
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium py-3 rounded-[10px] border border-[#1D4ED8] cursor-pointer"
          >
            Place a Bid
          </button>
        </div>
      </div>
    </AuctionProvider>
  );
}
