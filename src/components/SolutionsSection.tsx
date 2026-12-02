"use client";

const SOLUTIONS = [
  {
    num: "01",
    title: "FOR INDIE MAKERS",
    desc: "Get your product out of noisy feeds and onto a calm, focused homepage spotlight for 24 hours.",
    code: "MAKER_SPOTLIGHT",
  },
  {
    num: "02",
    title: "FOR EARLY ADOPTERS",
    desc: "Discover thoughtful tools, side projects, and software crafted by independent builders.",
    code: "DAILY_DISCOVERY",
  },
  {
    num: "03",
    title: "FOR CURATORS",
    desc: "Browse a permanent archive of featured launches with clean, distraction-free product listings.",
    code: "SPOTLIGHT_ARCHIVE",
  },
];

export function SolutionsSection() {
  return (
    <section
      id="solutions"
      className="bg-[#F2F2F0] py-24 sm:py-32 px-4 sm:px-8 border-b border-[#D8D8D5] scroll-mt-16"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="mb-16">
          <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-2">
            WHO IT&apos;S FOR
          </span>
          <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-[-0.02em] text-[#111111] leading-none max-w-3xl">
            BUILT AROUND MAKERS AND CURIOUS VISITORS
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SOLUTIONS.map((item) => (
            <div
              key={item.num}
              className="bg-white border border-[#111111] p-8 sm:p-10 flex flex-col justify-between gap-10 hover:-translate-y-1 transition-transform duration-300"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#D8D8D5]">
                  <span className="font-display text-5xl text-[#111111]">
                    {item.num}
                  </span>
                  <span className="font-mono text-[11px] text-[#2563EB]">
                    {item.code}
                  </span>
                </div>

                <h3 className="font-display text-3xl uppercase text-[#111111] mb-4">
                  {item.title}
                </h3>
                <p className="font-sans text-sm text-[#555555] leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <svg
                viewBox="0 0 240 48"
                fill="none"
                aria-hidden="true"
                className="w-full h-10"
              >
                <line
                  x1="0"
                  y1="24"
                  x2="240"
                  y2="24"
                  stroke="#D8D8D5"
                  strokeWidth="1"
                />
                <rect
                  x="8"
                  y="14"
                  width="20"
                  height="20"
                  stroke="#111111"
                  strokeWidth="1.5"
                />
                <circle
                  cx="120"
                  cy="24"
                  r="8"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                />
                <rect
                  x="212"
                  y="14"
                  width="20"
                  height="20"
                  stroke="#111111"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
