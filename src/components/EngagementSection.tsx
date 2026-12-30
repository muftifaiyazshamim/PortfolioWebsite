"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { fadeUp, springSnappy, staggerParent, VIEWPORT } from "@/lib/motion";
import { engagementCopy, engagementPlans } from "@/lib/siteConfig";
import PilotButton from "./PilotButton";

/** Three monochrome engagement cards with staggered scroll reveals and spring hover lift. */
export default function EngagementSection() {
  return (
    <section id="pricing" className="relative bg-black px-5 py-24 sm:px-8 lg:px-10 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          className="max-w-2xl"
        >
          <motion.p
            variants={fadeUp}
            className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-white/45"
          >
            <span aria-hidden="true" className="h-px w-6 bg-white/30" />
            {engagementCopy.eyebrow}
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="mt-4 text-balance text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl lg:text-5xl"
          >
            {engagementCopy.title}
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg"
          >
            {engagementCopy.description}
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          className="mt-14 grid gap-5 md:grid-cols-3"
        >
          {engagementPlans.map((plan) => {
            const Icon = plan.icon;
            return (
              <motion.article
                key={plan.title}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                transition={springSnappy}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-3xl border p-7 lg:p-8",
                  plan.highlight
                    ? "border-white/90 bg-white text-black shadow-[0_40px_120px_-40px_rgba(255,255,255,0.45)]"
                    : "border-white/10 bg-white/[0.035] text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.055]",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={cn(
                      "flex size-11 items-center justify-center rounded-2xl",
                      plan.highlight
                        ? "bg-black text-white"
                        : "border border-white/10 bg-white/[0.06] text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em]",
                      plan.highlight
                        ? "border-black/15 bg-black/[0.04] text-black/65"
                        : "border-white/10 text-white/50",
                    )}
                  >
                    {plan.label}
                  </span>
                </div>

                <h3 className="mt-7 text-[1.35rem] font-semibold tracking-[-0.025em]">
                  {plan.title}
                </h3>
                <p
                  className={cn(
                    "mt-3 text-sm leading-relaxed",
                    plan.highlight ? "text-black/65" : "text-white/55",
                  )}
                >
                  {plan.description}
                </p>

                <div
                  aria-hidden="true"
                  className={cn("my-6 h-px w-full", plan.highlight ? "bg-black/10" : "bg-white/[0.08]")}
                />

                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed">
                      <span
                        className={cn(
                          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                          plan.highlight ? "bg-black text-white" : "bg-white/10 text-white",
                        )}
                      >
                        <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className={plan.highlight ? "text-black/80" : "text-white/75"}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <PilotButton
                    label={plan.cta}
                    variant={plan.highlight ? "inverse" : "outline"}
                    className="w-full"
                  />
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
