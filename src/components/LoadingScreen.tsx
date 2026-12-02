"use client";

import { useEffect, useState } from "react";

export function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const id = setTimeout(() => {
        setProgress(100);
        setDismissed(true);
      }, 150);
      return () => clearTimeout(id);
    }

    const start = performance.now();
    const DURATION = 950;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / DURATION) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setDismissed(true), 220);
      }
    };

    rafId = requestAnimationFrame(tick);

    // Hard safety timeout so it never blocks access
    const safety = setTimeout(() => {
      setProgress(100);
      setDismissed(true);
    }, 1600);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(safety);
    };
  }, []);

  if (dismissed) return null;

  return (
    <div
      aria-hidden={dismissed}
      className={`fixed inset-0 z-[100] bg-black text-white flex flex-col items-center justify-between px-6 py-10 transition-opacity duration-500 ${
        progress >= 100 ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div />

      <div className="w-full max-w-md flex flex-col items-center">
        <div className="font-mono text-2xl sm:text-4xl tracking-[0.06em] mb-6 tabular-nums">
          LOADING [ {progress}% ]
        </div>

        <div className="w-full h-3.5 rounded-full border border-white/60 p-0.5 overflow-hidden">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-white transition-[width] duration-75"
          />
        </div>
      </div>

      <p className="font-mono text-[11px] sm:text-xs tracking-[0.18em] uppercase text-white/80 text-center">
        ONE HOMEPAGE SPOTLIGHT. ONE PRODUCT. EVERY DAY.
      </p>
    </div>
  );
}
