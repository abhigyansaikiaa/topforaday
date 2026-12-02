"use client";

import { useState } from "react";
import Link from "next/link";

interface TopNavProps {
  userEmail?: string | null;
  onSignOut?: () => void;
  variant?: "overlay" | "solid";
}

export function IndieSpotArcGlyph() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="w-4 h-4 text-[#14161c] shrink-0"
      aria-hidden="true"
    >
      <path
        d="M4 16A12 12 0 0 1 16 4"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="15.5" cy="4.5" r="1.8" fill="#2b8bf2" />
    </svg>
  );
}

const NAV_LINKS = [
  { href: "/#discover", label: "Discover" },
  { href: "/submit", label: "Submit a Product" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
];

export function TopNav({
  userEmail,
  onSignOut,
  variant = "overlay",
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const wrapperClass =
    variant === "overlay"
      ? "relative w-full px-[14px] pt-[16px] z-30"
      : "relative w-full px-[14px] pt-[16px] pb-4 border-b border-[#e6e7ea] bg-white z-30";

  return (
    <header className={wrapperClass}>
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
        {/* Left: White Navigation Box + Blue Square Menu Button */}
        <div className="relative flex items-stretch bg-white border border-[#e6e7ea] shadow-[0_4px_20px_rgba(20,22,28,0.08)]">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-4 py-2.5 text-[#14161c] font-medium tracking-[-0.02em] text-sm sm:text-[15px] whitespace-nowrap"
          >
            <IndieSpotArcGlyph />
            <span>IndieSpot</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="w-11 bg-[#2b8bf2] hover:bg-[#1f78dc] transition-colors flex flex-col items-center justify-center gap-[5px] group cursor-pointer"
          >
            <span className="w-4 h-[1.5px] bg-white transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-[2px]" />
            <span className="w-4 h-[1.5px] bg-white transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-y-[2px]" />
          </button>

          {menuOpen && (
            <nav
              aria-label="Primary"
              className="absolute top-full left-0 mt-2 w-56 bg-white border border-[#e6e7ea] shadow-[0_18px_48px_rgba(20,22,28,0.14)] py-2 flex flex-col z-40"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2.5 text-sm text-[#14161c] hover:bg-[#f6f7f9] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              {userEmail && (
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2.5 text-sm text-[#2b8bf2] border-t border-[#e6e7ea] mt-1 hover:bg-[#f6f7f9] transition-colors"
                >
                  Founder Dashboard
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* Right: Sign In + Blue Submit a Product Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {userEmail ? (
            <div className="flex items-center gap-3 bg-white px-3 py-2 border border-[#e6e7ea]">
              <Link
                href="/dashboard"
                className="text-xs sm:text-sm font-medium text-[#14161c] hover:text-[#2b8bf2] transition-colors whitespace-nowrap"
              >
                Dashboard
              </Link>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="text-xs text-[#7b7f8a] hover:text-[#14161c] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign Out
                </button>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-white border border-[#e6e7ea] hover:border-[#14161c] text-[#14161c] text-xs sm:text-sm font-medium px-3.5 py-2.5 transition-colors whitespace-nowrap"
            >
              Sign In
            </Link>
          )}

          <Link
            href="/submit"
            className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-white text-xs sm:text-sm font-medium px-4 sm:px-5 py-2.5 transition-colors whitespace-nowrap"
          >
            Submit a Product
          </Link>
        </div>
      </div>
    </header>
  );
}
