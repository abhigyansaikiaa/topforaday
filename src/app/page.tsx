"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { AuctionProvider } from "@/components/AuctionProvider";
import { LoadingScreen } from "@/components/LoadingScreen";
import { FixedHeader } from "@/components/FixedHeader";
import { HeroSection } from "@/components/HeroSection";
import { BidFormSection } from "@/components/BidFormSection";
import { LiveBidFeedSection } from "@/components/LiveBidFeedSection";
import { WordCloudManifesto } from "@/components/WordCloudManifesto";
import { WeArePanorama } from "@/components/WeArePanorama";
import { PlatformCapabilitiesSection } from "@/components/PlatformCapabilitiesSection";
import { DarkWhatWeDoSection } from "@/components/DarkWhatWeDoSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { MetricsSection } from "@/components/MetricsSection";
import { SolutionsSection } from "@/components/SolutionsSection";
import { CustomerProofSection } from "@/components/CustomerProofSection";
import { FinalCtaSection } from "@/components/FinalCtaSection";
import { DotMatrixFooter } from "@/components/DotMatrixFooter";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: !prefersReducedMotion,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <AuctionProvider>
      <div className="min-h-screen bg-[#F2F2F0] text-[#111111]">
        <LoadingScreen />
        <FixedHeader />

        <main>
          <HeroSection />

          <BidFormSection />

          <LiveBidFeedSection />

          <WordCloudManifesto />

          <WeArePanorama />

          <PlatformCapabilitiesSection />

          <DarkWhatWeDoSection />

          <HowItWorksSection />

          <MetricsSection />

          <SolutionsSection />

          <CustomerProofSection />

          <FinalCtaSection />
        </main>

        <DotMatrixFooter />
      </div>
    </AuctionProvider>
  );
}
