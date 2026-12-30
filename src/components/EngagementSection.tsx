import { Check } from "lucide-react";
import PilotButton from "./PilotButton";
import { cn } from "@/lib/cn";
import { engagementPlans } from "@/lib/siteConfig";

/** Three monochrome engagement cards below the live canvas journey. Server Component. */
export default function EngagementSection() {
  return (
    <section id="pricing" className="relative bg-black px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/50">
            Engagements
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Three ways to work with us
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60 sm:text-lg">
            Start with a website, run your school on the platform, or hand the whole stack to our
            team. Every engagement begins with a pilot.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {engagementPlans.map((plan) => {
            const Icon = plan.icon;
            return (
              <article
                key={plan.title}
                className={cn(
                  "relative flex flex-col rounded-2xl border p-7 transition-colors duration-300",
                  plan.highlight
                    ? "border-white bg-white text-black"
                    : "border-white/12 bg-white/[0.03] text-white hover:border-white/30 hover:bg-white/[0.06]",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "flex size-11 items-center justify-center rounded-xl border",
                      plan.highlight
                        ? "border-black/10 bg-black/5 text-black"
                        : "border-white/15 bg-white/[0.08] text-white",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
                      plan.highlight
                        ? "border-black/15 text-black/70"
                        : "border-white/15 text-white/60",
                    )}
                  >
                    {plan.label}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-semibold tracking-tight">{plan.title}</h3>
                <p
                  className={cn(
                    "mt-3 text-sm leading-relaxed",
                    plan.highlight ? "text-black/70" : "text-white/60",
                  )}
                >
                  {plan.description}
                </p>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <Check
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          plan.highlight ? "text-black" : "text-white",
                        )}
                        aria-hidden="true"
                      />
                      <span className={plan.highlight ? "text-black/80" : "text-white/80"}>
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
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
