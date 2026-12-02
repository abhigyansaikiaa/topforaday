"use client";

import { getMailtoHref } from "@/lib/site-config";

export function FinalCtaSection() {
  const getStartedHref = getMailtoHref("get_started");
  const requestDemoHref = getMailtoHref("request_demo");

  return (
    <section
      id="contact"
      className="bg-white py-24 sm:py-32 px-4 sm:px-8 border-b border-[#D8D8D5] scroll-mt-16"
    >
      <div className="max-w-[1380px] mx-auto text-center">
        <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-4">
          GET IN TOUCH
        </span>

        <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl uppercase tracking-[-0.025em] leading-[0.95] text-[#111111] max-w-5xl mx-auto mb-6">
          PUT YOUR PRODUCT IN THE SPOTLIGHT.
        </h2>

        <p className="font-sans text-sm sm:text-base text-[#555555] max-w-xl mx-auto leading-relaxed mb-10">
          See how Top for a day can showcase your independent product to curious
          visitors for 24 hours.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={getStartedHref}
            className="bg-[#111111] hover:bg-[#2563EB] text-white font-mono text-xs sm:text-sm tracking-[0.12em] uppercase px-8 py-4 transition-colors"
          >
            GET STARTED
          </a>
          <a
            href={requestDemoHref}
            className="border border-[#111111] bg-white hover:bg-[#F2F2F0] text-[#111111] font-mono text-xs sm:text-sm tracking-[0.12em] uppercase px-8 py-4 transition-colors"
          >
            SUBMIT INQUIRY
          </a>
        </div>
      </div>
    </section>
  );
}
