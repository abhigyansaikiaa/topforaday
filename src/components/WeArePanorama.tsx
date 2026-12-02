"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const INTERSTITIAL_STATEMENTS = [
  "Good products should be seen. Not buried.",
  "One spotlight a day. Not a noisy leaderboard.",
  "Makers should focus on building. Not gaming algorithms.",
  "Better discovery starts with undivided attention.",
];

const PHILOSOPHY_CARDS = [
  {
    num: "01",
    title: "CLARITY",
    bgWord: "SPOTLIGHT",
    desc1:
      "Most discovery sites overwhelm visitors with dozens of competing launches every hour.",
    desc2:
      "Top for a day focuses attention on one product at a time so every feature is actually read and explored.",
    caption: "SINGLE_FOCUS_01",
  },
  {
    num: "02",
    title: "AUCTION RULES",
    bgWord: "VISIBILITY",
    desc1:
      "The highest bid wins. No editorial selection. No team approval. The auction decides.",
    desc2:
      "At midnight UTC, the leading bid claims the full 24-hour homepage spotlight.",
    caption: "HIGHEST_BID_02",
  },
  {
    num: "03",
    title: "CONTINUITY",
    bgWord: "ARCHIVE",
    desc1:
      "A daily spotlight should not vanish without a trace when the next day begins.",
    desc2:
      "Every featured product enters a permanent archive with its own shareable listing.",
    caption: "PERMANENT_RECORD_03",
  },
];

export function WeArePanorama() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getScrollAmount()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      clearTimeout(refreshTimer);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#F2F2F0] border-b border-[#D8D8D5] overflow-hidden"
    >
      <div
        ref={trackRef}
        className="flex flex-col lg:flex-row lg:w-max lg:h-screen lg:items-center"
      >
        <div className="w-full lg:w-[100vw] shrink-0 px-5 sm:px-12 py-20 lg:py-0 flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="max-w-xl">
            <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-3">
              01 · WHO WE ARE
            </span>
            <div className="flex items-center gap-5 mb-6">
              <h2 className="font-display text-6xl sm:text-8xl uppercase text-[#111111] leading-none">
                WE ARE
              </h2>
              <div
                aria-hidden="true"
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-white via-[#F2F2F0] to-[#D8D8D5] border border-white shadow-[0_18px_36px_rgba(17,17,17,0.14),inset_0_4px_10px_#ffffff] flex items-center justify-center font-display text-5xl sm:text-7xl text-[#111111]"
              >
                T
              </div>
            </div>
            <h3 className="font-display text-3xl sm:text-4xl uppercase text-[#111111] leading-[1.05] mb-4">
              We are building a calmer, sharper way to discover independent
              products.
            </h3>
            <p className="font-sans text-sm sm:text-base text-[#555555] leading-relaxed">
              Top for a day gives one product the entire homepage spotlight each
              day — no noisy feeds, no upvote manipulation, just focused
              discovery.
            </p>
          </div>

          <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 240 240"
              className="w-full h-full animate-slow-spin"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="circle-text-path"
                  d="M 120, 120 m -92, 0 a 92,92 0 1,1 184,0 a 92,92 0 1,1 -184,0"
                />
              </defs>
              <text className="fill-[#111111] font-mono text-[10.5px] tracking-[0.24em]">
                <textPath href="#circle-text-path">
                  Top for a day • ONE SPOTLIGHT • TWENTY FOUR HOURS •
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-14 rounded-full border border-[#111111] bg-white flex flex-col items-center justify-center text-center p-4 shadow-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB] mb-2" />
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#111111]">
                DAILY
                <br />
                SPOTLIGHT
              </span>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[95vw] shrink-0 px-5 sm:px-12 py-16 lg:py-0 flex items-center justify-center border-t lg:border-t-0 lg:border-l border-[#D8D8D5]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 max-w-5xl">
            {INTERSTITIAL_STATEMENTS.map((stmt, idx) => (
              <div
                key={stmt}
                className="border-t border-[#111111] pt-4 flex flex-col gap-2"
              >
                <span className="font-mono text-xs text-[#2563EB]">
                  0{idx + 1}
                </span>
                <p className="font-display text-3xl sm:text-4xl uppercase text-[#111111] leading-[1.05]">
                  {stmt}
                </p>
              </div>
            ))}
          </div>
        </div>

        {PHILOSOPHY_CARDS.map((card) => (
          <div
            key={card.num}
            className="relative w-full lg:w-[70vw] shrink-0 px-5 sm:px-12 py-16 lg:py-0 flex items-center justify-center border-t lg:border-t-0 lg:border-l border-[#D8D8D5] overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 left-4 font-display text-[110px] sm:text-[180px] uppercase text-[#D8D8D5]/65 leading-none select-none"
            >
              {card.bgWord}
            </div>

            <div className="relative z-10 bg-white border border-[#111111] p-8 sm:p-12 max-w-xl w-full shadow-[10px_10px_0_#D8D8D5]">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#D8D8D5]">
                <span className="font-display text-4xl sm:text-5xl text-[#111111]">
                  {card.num}
                </span>
                <span className="font-mono text-[11px] text-[#2563EB]">
                  {card.caption}
                </span>
              </div>
              <h3 className="font-display text-4xl sm:text-5xl uppercase text-[#111111] mb-4">
                {card.title}
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#292929] leading-relaxed mb-3">
                {card.desc1}
              </p>
              <p className="font-sans text-sm text-[#292929] leading-relaxed">
                {card.desc2}
              </p>
            </div>
          </div>
        ))}

        <div className="w-full lg:w-[85vw] shrink-0 px-5 sm:px-12 py-16 lg:py-0 flex flex-col items-center justify-center border-t lg:border-t-0 lg:border-l border-[#D8D8D5]">
          <div className="max-w-3xl w-full">
            <div className="font-mono text-xs tracking-[0.14em] text-[#292929] mb-4">
              SPOTLIGHT_FLOW_SCHEMATIC // Top for a day
            </div>
            <svg
              viewBox="0 0 800 220"
              fill="none"
              className="w-full h-auto border border-[#111111] bg-white p-4"
              aria-label="Top for a day daily spotlight workflow schematic"
            >
              <rect x="30" y="70" width="140" height="80" stroke="#111111" strokeWidth="1.5" />
              <text x="100" y="114" textAnchor="middle" fill="#111111" fontSize="13" fontFamily="monospace">
                SUBMIT
              </text>
              <line x1="170" y1="110" x2="250" y2="110" stroke="#111111" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="290" cy="110" r="42" stroke="#2563EB" strokeWidth="2" />
              <text x="290" y="114" textAnchor="middle" fill="#111111" fontSize="13" fontFamily="monospace">
                AUCTION
              </text>
              <line x1="332" y1="110" x2="430" y2="110" stroke="#111111" strokeWidth="1.5" />
              <rect x="430" y="55" width="150" height="110" stroke="#111111" strokeWidth="1.5" />
              <text x="505" y="102" textAnchor="middle" fill="#111111" fontSize="13" fontFamily="monospace">
                24H FEATURE
              </text>
              <text x="505" y="124" textAnchor="middle" fill="#2563EB" fontSize="11" fontFamily="monospace">
                ONE SPOTLIGHT
              </text>
              <line x1="580" y1="110" x2="640" y2="110" stroke="#111111" strokeWidth="1.5" />
              <rect x="640" y="70" width="130" height="80" stroke="#111111" strokeWidth="1.5" />
              <text x="705" y="114" textAnchor="middle" fill="#111111" fontSize="13" fontFamily="monospace">
                ARCHIVE
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
