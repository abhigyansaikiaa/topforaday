import Link from "next/link";
import { FixedHeader } from "@/components/FixedHeader";
import { SITE_CONFIG } from "@/lib/site-config";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F2F2F0] text-[#111111] flex flex-col justify-between">
      <FixedHeader />
      <main className="px-4 sm:px-8 pt-32 pb-20">
        <div className="max-w-3xl mx-auto bg-white border border-[#111111] p-8 sm:p-12 space-y-5">
          <h1 className="font-display text-4xl uppercase text-[#111111]">
            Terms of Service
          </h1>
          <p className="font-sans text-sm text-[#292929] leading-relaxed">
            {SITE_CONFIG.brandName} provides a curated daily homepage spotlight
            and archive for independent digital products.
          </p>
          <p className="font-sans text-sm text-[#292929] leading-relaxed">
            Submitted products must be real, live, and owned by the submitting
            maker. The highest valid bid at midnight UTC determines daily spotlight scheduling.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="font-mono text-xs text-[#2563EB] hover:underline"
            >
              ← BACK TO {SITE_CONFIG.brandName}
            </Link>
          </div>
        </div>
      </main>
      <footer className="px-4 sm:px-8 py-8 border-t border-[#D8D8D5] text-center font-mono text-xs text-[#292929]">
        © 2026 {SITE_CONFIG.brandName}. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}
