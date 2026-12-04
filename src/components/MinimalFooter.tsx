import Link from "next/link";

export function MinimalFooter() {
  return (
    <footer className="border-t border-[#E5E5E0] mt-10 pt-6 pb-20 sm:pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B6B6B]">
        <p className="text-[#111111] font-medium">
          Top for a day — One homepage, one winner, every day.
        </p>

        <nav aria-label="Footer links" className="flex items-center gap-4 font-mono text-[11px]">
          <a href="#how-it-works" className="hover:text-[#111111]">
            Rules
          </a>
          <Link href="/terms" className="hover:text-[#111111]">
            FAQ
          </Link>
          <Link href="/privacy" className="hover:text-[#111111]">
            Contact
          </Link>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111111]"
          >
            X
          </a>
        </nav>
      </div>

      <p className="mt-2 font-mono text-[11px] text-[#6B6B6B]">
        All payments final for winners only, losers refunded in full.
      </p>
    </footer>
  );
}
