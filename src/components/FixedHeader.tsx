"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Sparkles } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "HOME" },
  { id: "platform", label: "PLATFORM" },
  { id: "solutions", label: "SOLUTIONS" },
  { id: "contact", label: "CONTACT" },
];

const springConfig = {
  type: "spring" as const,
  stiffness: 340,
  damping: 30,
  mass: 0.9,
};

const listVariants = {
  expanded: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.05,
    },
  },
  collapsed: {
    opacity: 0,
    transition: {
      staggerChildren: 0.03,
      staggerDirection: -1,
    },
  },
};

const itemVariants = {
  expanded: { opacity: 1, y: 0, scale: 1 },
  collapsed: { opacity: 0, y: -6, scale: 0.94 },
};

export function FixedHeader() {
  const [activeId, setActiveId] = useState("home");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const lastScrollYRef = useRef(0);
  const maxDownYRef = useRef(0);
  const manualExpandedRef = useRef(false);

  // Active section detection via IntersectionObserver
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter(Boolean) as HTMLElement[];

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Framer Motion scroll-driven collapse (>150px down) & expand (~80px up)
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    maxDownYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const prevY = lastScrollYRef.current;
      const delta = currentY - prevY;

      if (Math.abs(delta) < 4) return;

      if (currentY <= 150) {
        manualExpandedRef.current = false;
        maxDownYRef.current = currentY;
        setIsCollapsed(false);
        lastScrollYRef.current = currentY;
        return;
      }

      if (delta > 0) {
        // Scrolling down
        maxDownYRef.current = Math.max(maxDownYRef.current, currentY);
        if (currentY > 150 && !manualExpandedRef.current) {
          setIsCollapsed(true);
        } else if (
          manualExpandedRef.current &&
          currentY - maxDownYRef.current > 40
        ) {
          manualExpandedRef.current = false;
          setIsCollapsed(true);
        }
      } else {
        // Scrolling up: expand after ~80px of upward movement
        const upwardDistance = maxDownYRef.current - currentY;
        if (upwardDistance >= 80) {
          manualExpandedRef.current = false;
          setIsCollapsed(false);
          maxDownYRef.current = currentY;
        }
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleExpandClick = () => {
    manualExpandedRef.current = true;
    maxDownYRef.current = window.scrollY;
    setIsCollapsed(false);
  };

  return (
    <header className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-20px)] pointer-events-none">
      <motion.div
        layout={!prefersReducedMotion}
        transition={springConfig}
        className="pointer-events-auto flex items-center justify-center rounded-full border border-[#D8D8D5] bg-[#F2F2F0]/92 backdrop-blur-sm font-mono text-[10px] sm:text-[11px] text-[#111111]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isCollapsed ? (
            <motion.button
              key="collapsed-trigger"
              type="button"
              onClick={handleExpandClick}
              aria-label="Expand navigation menu"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
              transition={springConfig}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#111111] hover:bg-[#D8D8D5]/60 transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </motion.button>
          ) : (
            <motion.div
              key="expanded-nav"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex items-center gap-1.5 sm:gap-3 px-2.5 sm:px-3.5 py-1.5"
            >
              {/* TopForADay Brand Logo */}
              <motion.a
                href="#home"
                initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                transition={springConfig}
                className="flex items-center gap-1.5 pr-2 sm:pr-3 border-r border-[#D8D8D5] shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="font-semibold tracking-tight text-[#111111] whitespace-nowrap">
                  TopForADay
                </span>
              </motion.a>

              {/* Staggered Navigation Links */}
              <motion.nav
                aria-label="Primary"
                variants={listVariants}
                initial={prefersReducedMotion ? false : "collapsed"}
                animate="expanded"
                exit="collapsed"
                className="flex items-center gap-0.5 sm:gap-1"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <motion.a
                      key={item.id}
                      href={`#${item.id}`}
                      variants={itemVariants}
                      transition={springConfig}
                      className={`px-2 sm:px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                        isActive
                          ? "bg-[#D8D8D5] text-[#111111] font-medium"
                          : "text-[#555555] hover:text-[#111111]"
                      }`}
                    >
                      {item.label}
                    </motion.a>
                  );
                })}
              </motion.nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}
