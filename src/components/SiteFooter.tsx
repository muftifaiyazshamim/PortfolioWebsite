"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Mail, MessageSquareText } from "lucide-react";
import { fadeUp, springSnappy, staggerParent, VIEWPORT } from "@/lib/motion";
import { navLinks, site, whatsappUrl } from "@/lib/siteConfig";

const LINK_CLASS = "inline-flex items-center gap-1.5 text-sm text-white/65 transition-colors hover:text-white";

/** Clean dark footer with staggered reveals, spring link micro-interactions and a quiet wordmark. */
export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-black px-5 pt-16 sm:px-8 lg:px-10 lg:pt-24">
      <motion.div
        variants={staggerParent}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="mx-auto grid max-w-6xl gap-12 pb-16 md:grid-cols-[1.5fr_1fr_1fr]"
      >
        <motion.div variants={fadeUp}>
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-[-0.02em] text-white"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-white" />
            {site.name}
          </a>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
            {site.tagline}. SaaS for the school office — and custom software for everything else.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">
            <span aria-hidden="true" className="relative flex size-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-white" />
            </span>
            Pilot onboarding open
          </span>
        </motion.div>

        <motion.nav variants={fadeUp} aria-label="Footer">
          <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white/35">
            Explore
          </h3>
          <ul className="mt-5 space-y-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <motion.a
                  href={link.href}
                  whileHover={{ x: 3 }}
                  transition={springSnappy}
                  className={LINK_CLASS}
                >
                  {link.label}
                </motion.a>
              </li>
            ))}
            <li>
              <motion.a
                href="#top"
                whileHover={{ x: 3 }}
                transition={springSnappy}
                className={LINK_CLASS}
              >
                Back to top
                <ArrowUpRight className="size-3.5 text-white/35" aria-hidden="true" />
              </motion.a>
            </li>
          </ul>
        </motion.nav>

        <motion.div variants={fadeUp}>
          <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white/35">
            Contact
          </h3>
          <ul className="mt-5 space-y-3">
            <li>
              <motion.a
                href={`mailto:${site.contact.email}`}
                whileHover={{ x: 3 }}
                transition={springSnappy}
                className={LINK_CLASS}
              >
                <Mail className="size-4 text-white/40" aria-hidden="true" />
                {site.contact.email}
              </motion.a>
            </li>
            <li>
              <motion.a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 3 }}
                transition={springSnappy}
                className={LINK_CLASS}
              >
                <MessageSquareText className="size-4 text-white/40" aria-hidden="true" />
                WhatsApp us
              </motion.a>
            </li>
          </ul>
        </motion.div>
      </motion.div>

      <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-white/[0.08] py-6 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
        <p>© {site.name}. All rights reserved.</p>
        <p className="font-mono uppercase tracking-[0.18em]">
          School SaaS · Custom software · Pilot in 14 days
        </p>
      </div>

      {/* Quiet monochrome wordmark anchoring the page bottom */}
      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
        <p className="mx-auto max-w-[1440px] text-center text-[21vw] font-semibold leading-[0.82] tracking-[-0.06em] text-white/[0.04] lg:text-[12rem]">
          {site.name}
        </p>
      </div>
    </footer>
  );
}
