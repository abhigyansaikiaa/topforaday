"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CapabilityCube3D = dynamic(() => import("./CapabilityCube3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[340px] sm:h-[420px] flex items-center justify-center">
      <div className="w-48 h-48 border border-[#111111]/20 bg-white animate-pulse" />
    </div>
  ),
});

const CAPABILITY_FACES = [
  {
    id: "cap-spotlight",
    num: "01",
    title: "DAILY SPOTLIGHT",
    desc: "One selected product takes the full homepage spotlight for 24 hours.",
  },
  {
    id: "cap-discovery",
    num: "02",
    title: "CURATED DISCOVERY",
    desc: "Explore useful tools and creative projects made by independent founders.",
  },
  {
    id: "cap-profiles",
    num: "03",
    title: "MAKER PROFILES",
    desc: "Shareable product pages with direct links to founders and websites.",
  },
  {
    id: "cap-archive",
    num: "04",
    title: "PERMANENT ARCHIVE",
    desc: "Every featured product remains discoverable in our permanent record.",
  },
];

export function PlatformCapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 80%",
      end: "bottom 20%",
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section
      id="platform"
      ref={sectionRef}
      className="bg-white py-24 sm:py-32 px-4 sm:px-8 border-b border-[#D8D8D5] scroll-mt-16"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
          <div>
            <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-2">
              FOUR CONNECTED PILLARS
            </span>
            <h2 className="font-display text-5xl sm:text-7xl uppercase tracking-[-0.02em] text-[#111111] leading-none">
              PLATFORM CAPABILITIES
            </h2>
          </div>

          <span className="font-mono text-xs text-[#292929]">
            SCROLL OR SELECT FACE TO INSPECT
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <CapabilityCube3D
              scrollProgressRef={scrollProgressRef}
              selectedIndex={selectedIndex}
            />
          </div>

          <div className="lg:col-span-6 divide-y divide-[#D8D8D5] border-y border-[#D8D8D5]">
            {CAPABILITY_FACES.map((item, idx) => {
              const active = selectedIndex === idx;
              return (
                <button
                  key={item.id}
                  id={item.id}
                  type="button"
                  onClick={() =>
                    setSelectedIndex(selectedIndex === idx ? null : idx)
                  }
                  className={`w-full text-left py-6 px-4 transition-colors flex items-start justify-between gap-6 cursor-pointer ${
                    active ? "bg-[#F2F2F0]" : "hover:bg-[#F2F2F0]/60"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="font-mono text-xs text-[#2563EB]">
                        {item.num}
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl uppercase text-[#111111]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="font-sans text-sm text-[#292929] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <span className="font-mono text-xs text-[#111111] shrink-0 pt-1">
                    {active ? "[ ACTIVE ]" : "[ VIEW ]"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
