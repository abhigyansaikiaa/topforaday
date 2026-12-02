"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function DotMatrixFooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let dots: Dot[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;

    const buildDots = () => {
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 220;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen sample of "SAY HELLO"
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.fillStyle = "#FFFFFF";
      octx.fillRect(0, 0, w, h);
      octx.fillStyle = "#000000";
      const fontSize = Math.min(w * 0.19, 175);
      octx.font = `900 ${fontSize}px 'Arial Narrow', Impact, sans-serif`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText("SAY HELLO", w / 2, h / 2);

      const data = octx.getImageData(0, 0, w, h).data;
      const gap = w < 640 ? 5 : 6;
      const nextDots: Dot[] = [];

      for (let y = 0; y < h; y += gap) {
        for (let x = 0; x < w; x += gap) {
          const idx = (y * w + x) * 4;
          if (data[idx] < 128) {
            nextDots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
          }
        }
      }
      dots = nextDots;
    };

    buildDots();
    window.addEventListener("resize", buildDots);

    const setPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = clientX - rect.left;
      pointerY = clientY - rect.top;
    };

    const onMouseMove = (e: MouseEvent) => setPointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        setPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    canvas.addEventListener("mousemove", onMouseMove, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("touchend", onLeave);

    const render = () => {
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 220;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#111111";

      const radius = w < 640 ? 48 : 74;

      for (const d of dots) {
        if (!prefersReducedMotion) {
          const dx = d.x - pointerX;
          const dy = d.y - pointerY;
          const dist = Math.hypot(dx, dy);

          if (dist < radius && dist > 0.01) {
            const force = (1 - dist / radius) * 9.5;
            d.vx += (dx / dist) * force;
            d.vy += (dy / dist) * force;
          }

          d.vx += (d.ox - d.x) * 0.09;
          d.vy += (d.oy - d.y) * 0.09;
          d.vx *= 0.8;
          d.vy *= 0.8;
          d.x += d.vx;
          d.y += d.vy;
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.75, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", buildDots);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("mouseleave", onLeave);
      canvas.removeEventListener("touchend", onLeave);
    };
  }, []);

  return (
    <footer className="bg-[#F2F2F0] pt-16 pb-10 px-4 sm:px-8">
      <div className="max-w-[1380px] mx-auto">
        {/* Interactive Dot-Matrix SAY HELLO */}
        <div
          ref={containerRef}
          className="w-full h-[140px] sm:h-[210px] mb-12 border-b border-[#D8D8D5]"
        >
          <canvas
            ref={canvasRef}
            aria-label="SAY HELLO interactive dot matrix"
            className="w-full h-full block cursor-crosshair"
          />
        </div>

        {/* Footer Content */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 pb-8 border-b border-[#D8D8D5]">
          <div>
            <div className="font-display text-4xl sm:text-5xl uppercase text-[#111111] mb-2">
              {SITE_CONFIG.brandName}
            </div>
            <p className="font-sans text-sm text-[#292929]">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] text-[#292929] max-w-md">
            A CURATED DAILY SPOTLIGHT PLATFORM FOR INDEPENDENT PRODUCTS,
            MAKERS, AND CURIOUS VISITORS.
          </p>
        </div>

        {/* Bottom Information Bar */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase text-[#111111]">
          <span>© {SITE_CONFIG.brandName}</span>

          <div className="flex flex-wrap items-center gap-6">
            <span>
              CONTACT:{" "}
              {SITE_CONFIG.hasConfiguredEmail ? (
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="text-[#2563EB] hover:underline"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
              ) : (
                <span className="text-[#292929]">
                  {SITE_CONFIG.contactEmail}
                </span>
              )}
            </span>

            <Link href="/privacy" className="hover:text-[#2563EB]">
              PRIVACY POLICY
            </Link>
            <Link href="/terms" className="hover:text-[#2563EB]">
              TERMS OF SERVICE
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
