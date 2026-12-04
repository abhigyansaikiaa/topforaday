"use client";

const STEPS = [
  {
    num: "01",
    text: "Submit and bid, min $1.",
  },
  {
    num: "02",
    text: "Anyone can outbid you anytime.",
  },
  {
    num: "03",
    text: "Highest bid at midnight UTC wins.",
  },
  {
    num: "04",
    text: "Winner gets the homepage for 24 hours, losers refunded.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-label="How it works"
      className="bg-white border border-[#E5E5E0] rounded-[12px] p-5 sm:p-6 scroll-mt-28"
    >
      <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6B6B] mb-4">
        HOW IT WORKS
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {STEPS.map((step) => (
          <div key={step.num} className="space-y-1">
            <div className="font-mono text-xs font-semibold text-[#111111]">
              {step.num}
            </div>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              {step.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
