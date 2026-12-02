"use client";

const SERVICE_TAGS = [
  "SPOTLIGHT",
  "DISCOVERY",
  "CURATION",
  "MAKERS",
  "LAUNCHES",
  "VISIBILITY",
  "ARCHIVE",
  "CRAFT",
  "INDEPENDENT",
  "DAILY",
];

export function DarkWhatWeDoSection() {
  return (
    <section className="bg-[#F2F2F0] text-[#111111] py-28 sm:py-36 px-4 sm:px-8 border-b border-[#D8D8D5]">
      <div className="max-w-[1280px] mx-auto text-center">
        <div className="font-mono text-xs tracking-[0.18em] uppercase text-[#777777] mb-10">
          (2026 - NOW, WHAT WE DO)
        </div>

        <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl uppercase tracking-[-0.015em] leading-[1.02] text-[#111111] max-w-4xl mx-auto mb-8">
          One product owns the spotlight every day.
        </h2>

        <p className="font-sans text-sm sm:text-base text-[#555555] max-w-2xl mx-auto leading-relaxed mb-14">
          From curated launches and maker profiles to a permanent spotlight
          archive, Top for a day is built to give independent products undivided
          attention for 24 hours.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {SERVICE_TAGS.map((tag) => (
            <span
              key={tag}
              className="font-mono text-[11px] tracking-[0.12em] uppercase border border-[#D8D8D5] bg-white px-3.5 py-2 text-[#111111] hover:border-[#2563EB] hover:-translate-y-0.5 transition-all"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
