"use client";

const STEPS = [
  {
    num: "01",
    title: "SUBMIT AND BID",
    code: "STEP_01",
    desc: "Submit your product and place a bid. Minimum bid is $1.",
  },
  {
    num: "02",
    title: "ANYONE CAN OUTBID YOU",
    code: "STEP_02",
    desc: "Other participants can place a higher bid at any time.",
  },
  {
    num: "03",
    title: "MIDNIGHT DECIDES",
    code: "STEP_03",
    desc: "The highest bid at midnight UTC wins the daily auction.",
  },
  {
    num: "04",
    title: "GET THE SPOTLIGHT",
    code: "STEP_04",
    desc: "The winner gets the homepage for 24 hours. Losing bidders are refunded in full.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-[#F2F2F0] py-24 sm:py-32 px-4 sm:px-8 border-b border-[#D8D8D5] scroll-mt-16"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-16">
          <div>
            <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-2">
              HOW IT WORKS
            </span>
            <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-[-0.02em] text-[#111111] leading-none">
              A simpler spotlight flow.
            </h2>
          </div>
          <span className="font-mono text-xs text-[#222222]">
            ONE PRODUCT PER DAY
          </span>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-px bg-[#111111]/25"
          />

          {STEPS.map((step) => (
            <div
              key={step.num}
              className="relative bg-white border border-[#111111] p-7 sm:p-9 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="font-display text-5xl text-[#111111]">
                    {step.num}
                  </span>
                  <span className="font-mono text-[11px] text-[#2563EB]">
                    {step.code}
                  </span>
                </div>
                <h3 className="font-display text-3xl uppercase text-[#111111] mb-3">
                  {step.title}
                </h3>
                <p className="font-sans text-sm text-[#555555] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
