"use client";

import { APPROVED_TESTIMONIAL } from "@/lib/site-config";

export function CustomerProofSection() {
  return (
    <section className="bg-white py-20 sm:py-28 px-4 sm:px-8 border-b border-[#D8D8D5]">
      <div className="max-w-4xl mx-auto text-center">
        <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-3">
          TRUST IS BUILT THROUGH CRAFT.
        </span>

        {APPROVED_TESTIMONIAL ? (
          <div className="border border-[#111111] bg-[#F2F2F0] p-8 sm:p-12 mt-6">
            <blockquote className="font-sans text-lg sm:text-xl text-[#111111] leading-relaxed mb-6">
              &ldquo;{APPROVED_TESTIMONIAL.quote}&rdquo;
            </blockquote>
            <div className="font-mono text-xs text-[#111111] uppercase">
              {APPROVED_TESTIMONIAL.authorName} — {APPROVED_TESTIMONIAL.company}
            </div>
          </div>
        ) : (
          <>
            <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-[-0.02em] text-[#111111] mb-5">
              Built for independent builders and their launches.
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#555555] max-w-xl mx-auto leading-relaxed">
              One curated homepage spotlight each day, transparent metrics, and
              a permanent archive for every featured product.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
