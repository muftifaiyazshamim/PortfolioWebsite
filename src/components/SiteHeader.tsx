"use client";

import { useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform, type Variants } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT, springSnappy } from "@/lib/motion";
import { navLinks, site } from "@/lib/siteConfig";
import PilotButton from "./PilotButton";

const menuVariants: Variants = {
  hidden: { opacity: 0, y: -12, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 28,
      mass: 0.8,
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
  exit: { opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.18, ease: "easeIn" } },
};

const menuItemVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
};

/** Minimal fixed transparent navbar. Anchor clicks are smoothed by Lenis (`anchors: true`). */
export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Transparent over the hero; fades into dark glass once the page starts scrolling.
  const { scrollY } = useScroll();
  const scrolledBackdrop = useTransform(scrollY, [0, 72], [0, 1]);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <motion.div
        aria-hidden="true"
        style={{ opacity: scrolledBackdrop }}
        className="pointer-events-none absolute inset-0 border-b border-white/[0.06] bg-black/80 backdrop-blur-xl"
      />
      <nav
        aria-label="Primary"
        className={cn(
          "relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 transition-colors duration-300 sm:px-8 lg:h-[4.5rem] lg:px-10",
          menuOpen
            ? "bg-black/85 backdrop-blur-xl"
            : "bg-linear-to-b from-black/85 via-black/40 to-transparent",
        )}
      >
        <motion.a
          href="#top"
          onClick={() => setMenuOpen(false)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={springSnappy}
          className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-white"
        >
          <span aria-hidden="true" className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-white" />
          </span>
          {site.name}
        </motion.a>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <motion.a
                href={link.href}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={springSnappy}
                className="inline-flex h-9 items-center rounded-full px-4 text-[13.5px] font-medium text-white/60 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white"
              >
                {link.label}
              </motion.a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <PilotButton size="sm" withArrow={false} className="hidden sm:inline-flex" />
          <motion.button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            whileTap={{ scale: 0.92 }}
            transition={springSnappy}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white transition-colors hover:border-white/30 hover:bg-white/[0.07] md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {menuOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex"
                >
                  <X className="size-4" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="open"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex"
                >
                  <Menu className="size-4" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            variants={menuVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="mx-4 mt-1 overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0b]/95 p-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl md:hidden"
          >
            <ul className="flex flex-col">
              {navLinks.map((link) => (
                <motion.li key={link.href} variants={menuItemVariants}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3.5 text-[15px] text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight className="size-4 text-white/30" aria-hidden="true" />
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div variants={menuItemVariants} className="p-2 pt-3">
              <PilotButton className="w-full" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
