"use client";

const STEPS = [
  {
    num: "01",
    title: "SUBMIT",
    code: "STEP_01",
    desc: "Share your product link, tagline, and story for editorial review.",
  },
  {
    num: "02",
    title: "CURATE",
    code: "STEP_02",
    desc: "Our team reviews submissions for originality, quality, and clarity.",
  },
  {
    num: "03",
    title: "SPOTLIGHT",
    code: "STEP_03",
    desc: "Selected products take the full homepage spotlight for 24 hours and enter the archive.",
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

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-12 left-[15%] right-[15%] h-px bg-[#111111]/25"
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
