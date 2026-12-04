"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { formatUsd, useAuction } from "./AuctionProvider";

function getUtcMidnightCountdown(): { hours: string; minutes: string; seconds: string } {
  const now = new Date();
  const nextMidnightUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  const diffSeconds = Math.max(0, Math.floor((nextMidnightUtc - now.getTime()) / 1000));
  const hours = String(Math.floor(diffSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(diffSeconds % 60).padStart(2, "0");
  return { hours, minutes, seconds };
}

gsap.registerPlugin(ScrollTrigger);

const HeroBillboard3D = dynamic(() => import("./HeroBillboard3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] sm:h-[440px] lg:h-[480px] flex items-center justify-center">
      <div className="w-72 h-48 border-2 border-[#111111] bg-white p-6 flex flex-col justify-between shadow-[10px_10px_0_#D8D8D5]">
        <span className="font-mono text-xs text-[#2563EB]">FIG. 01</span>
        <span className="font-display text-4xl text-[#111111]">Top for a day</span>
      </div>
    </div>
  ),
});

export function HeroSection() {
  const { featuredProduct, highestBid } = useAuction();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const scrollProgressRef = useRef(0);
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

  const scrollToBidForm = () => {
    const target = document.getElementById("bid-form");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(".hero-line-inner", {
          yPercent: 105,
          duration: 0.85,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform",
        });

        if (headlineRef.current) {
          gsap.to(headlineRef.current, {
            y: -24,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative bg-[#F2F2F0] pt-28 sm:pt-32 pb-12 px-4 sm:px-8 flex flex-col justify-between overflow-hidden"
    >
      {/* Top Headline — Restrained Swiss/BPCO Editorial Contrast */}
      <div className="max-w-[950px] mx-auto text-center z-10 mb-4 sm:mb-6 relative">
        <h1
          ref={headlineRef}
          className="font-display text-[32px] sm:text-[52px] lg:text-[66px] uppercase tracking-[-0.02em] leading-[0.95] text-[#111111]"
        >
          <span className="block overflow-hidden pb-0.5">
            <span className="hero-line-inner block">ONE HOMEPAGE SPOTLIGHT</span>
          </span>

          <span className="block overflow-hidden pb-0.5">
            <span
              className="hero-line-inner block text-transparent"
              style={{ WebkitTextStroke: "1.5px #111111" }}
            >
              FOR INDIE MAKERS
            </span>
          </span>

          <span className="block overflow-hidden pb-1">
            <span className="hero-line-inner inline-block relative">
              EVERY DAY<span className="text-[#2563EB]">.</span>
              <span
                aria-hidden="true"
                className="block h-[2px] w-full bg-[#111111] mt-1"
              />
            </span>
          </span>
        </h1>
      </div>

      {/* Main 3D Architectural Billboard */}
      <div className="w-full max-w-[1100px] mx-auto my-2 z-10">
        <HeroBillboard3D scrollProgressRef={scrollProgressRef} />
      </div>

      {/* Daily Auction Bar */}
      <div className="w-full max-w-[1100px] mx-auto my-4 z-10">
        <div className="bg-white/80 backdrop-blur-md border border-[#111111] px-5 py-5 sm:px-8 sm:py-6 grid grid-cols-1 md:grid-cols-4 gap-5 items-center">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#777777] block mb-1">
              CURRENT FEATURED PRODUCT
            </span>
            <div className="font-display text-2xl sm:text-3xl uppercase text-[#111111] leading-none">
              {featuredProduct.productName}
            </div>
            <div className="font-sans text-xs text-[#555555] mt-1">
              by {featuredProduct.productName}
            </div>
          </div>

          <div className="md:border-l md:border-[#D8D8D5] md:pl-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#777777] block mb-1">
              CURRENT HIGHEST BID
            </span>
            <div
              data-testid="hero-highest-bid"
              className="font-display text-4xl sm:text-5xl text-[#111111] leading-none"
            >
              {formatUsd(highestBid)}
            </div>
          </div>

          <div className="md:border-l md:border-[#D8D8D5] md:pl-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#777777] block mb-1">
              ENDS AT MIDNIGHT UTC
            </span>
            <div
              aria-live="off"
              className="font-mono text-xl sm:text-2xl font-semibold tracking-tight text-[#111111]"
            >
              {countdown.hours}h : {countdown.minutes}m : {countdown.seconds}s
            </div>
          </div>

          <div className="flex md:justify-end">
            <button
              type="button"
              onClick={scrollToBidForm}
              className="w-full md:w-auto bg-[#2563EB] hover:bg-[#111111] text-white font-mono text-xs sm:text-sm tracking-[0.12em] uppercase px-6 py-3.5 transition-colors cursor-pointer"
            >
              Place a Bid
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Metadata & Scroll Prompt */}
      <div className="max-w-[1440px] w-full mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 z-10 pt-4">
        <div className="font-mono text-[10px] sm:text-[11px] leading-[1.5] text-[#555555] uppercase tracking-[0.08em]">
          <div className="text-[#111111] font-semibold normal-case">© Top for a day</div>
          <div>DAILY PRODUCT SPOTLIGHT PLATFORM</div>
          <div className="text-[#222222]">
            DISCOVERY / CURATION / SPOTLIGHT / ARCHIVE
          </div>
        </div>

        <div className="self-center flex flex-col items-center gap-2">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#222222]">
            PLEASE SCROLL TO EXPLORE
          </span>
          <div className="grid grid-cols-3 gap-0.5 w-4 h-4" aria-hidden="true">
            <span className="bg-[#111111]" />
            <span className="bg-transparent" />
            <span className="bg-[#111111]" />
            <span className="bg-transparent" />
            <span className="bg-[#2563EB]" />
            <span className="bg-transparent" />
            <span className="bg-[#111111]" />
            <span className="bg-transparent" />
            <span className="bg-[#111111]" />
          </div>
        </div>

        <div className="hidden sm:block w-48" />
      </div>
    </section>
  );
}
