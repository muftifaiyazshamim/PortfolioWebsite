"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { smoothScroll } from "@/lib/lenisInstance";
import { EASE_OUT, springSnappy, springSoft } from "@/lib/motion";
import { pilotCopy, pilotFields, pilotSuccess } from "@/lib/siteConfig";

type Props = {
  onClose: () => void;
};

type PilotForm = {
  school: string;
  admin: string;
  phone: string;
  students: string;
};

const EMPTY_FORM: PilotForm = { school: "", admin: "", phone: "", students: "" };

const LABEL_CLASS =
  "mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-white/45";
const FIELD_CLASS =
  "h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-[15px] text-white placeholder:text-white/25 outline-none transition-colors duration-200 focus:border-white/50 focus:bg-white/[0.07]";

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: "easeIn" } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: springSoft },
  exit: { opacity: 0, y: 18, scale: 0.96, transition: { duration: 0.2, ease: "easeIn" } },
};

/**
 * Mounted only while open (AnimatePresence keeps it mounted for the spring exit).
 * Collects the pilot request fields from siteConfig and swaps to an instant confirmation state.
 */
export default function PilotModal({ onClose }: Props) {
  const [form, setForm] = useState<PilotForm>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  // Scroll lock (page + Lenis), Escape handling and focus management — browser APIs only inside effects.
  useEffect(() => {
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    html.style.overflow = "hidden";
    const lenis = smoothScroll.get();
    lenis?.stop();

    const focusTimer = window.setTimeout(
      () => firstFieldRef.current?.focus({ preventScroll: true }),
      80,
    );
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      html.style.overflow = previousOverflow;
      lenis?.start();
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const update =
    (key: keyof PilotForm) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = event.target;
      setForm((current) => ({ ...current, [key]: value }));
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pilot-modal-title"
    >
      <motion.button
        type="button"
        aria-label={pilotCopy.closeLabel}
        onClick={onClose}
        variants={overlayVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-md"
      />

      <motion.div
        variants={panelVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        data-lenis-prevent
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#0b0b0c] p-5 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_50px_140px_-30px_rgba(255,255,255,0.22)] tall:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-white/45 to-transparent"
        />

        <motion.button
          type="button"
          onClick={onClose}
          aria-label={pilotCopy.closeLabel}
          whileHover={{ scale: 1.08, rotate: 90 }}
          whileTap={{ scale: 0.92 }}
          transition={springSnappy}
          className="absolute right-4 top-4 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/55 transition-colors hover:border-white/25 hover:text-white"
        >
          <X className="size-4" aria-hidden="true" />
        </motion.button>

        <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={springSoft}
              className="flex flex-col items-center py-4 text-center"
            >
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={springSnappy}
                className="flex size-14 items-center justify-center rounded-full bg-white text-black shadow-[0_0_60px_-10px_rgba(255,255,255,0.7)]"
              >
                <Check className="size-7" strokeWidth={2.5} aria-hidden="true" />
              </motion.span>
              <h2
                id="pilot-modal-title"
                className="mt-6 text-2xl font-semibold tracking-[-0.03em]"
              >
                {pilotSuccess.title}
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/55">
                {pilotSuccess.message(form.admin.trim(), form.school.trim())}
              </p>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={springSnappy}
                className="mt-8 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-white px-8 text-sm font-semibold text-black transition-colors hover:bg-white/90"
              >
                {pilotSuccess.doneLabel}
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={false}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.16 } }}
            >
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-white/45">
                {pilotCopy.eyebrow}
              </p>
              <h2
                id="pilot-modal-title"
                className="mt-3 pr-10 text-2xl font-semibold tracking-[-0.03em] sm:text-[1.6rem]"
              >
                {pilotCopy.title}
              </h2>
              <p className="mt-2 hidden text-sm leading-relaxed text-white/55 tall:block">
                {pilotCopy.description}
              </p>

              <form className="mt-4 space-y-2.5 tall:mt-5 tall:space-y-3" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="pilot-school" className={LABEL_CLASS}>
                    {pilotFields.school.label}
                  </label>
                  <input
                    ref={firstFieldRef}
                    id="pilot-school"
                    name="school"
                    required
                    autoComplete={pilotFields.school.autoComplete}
                    placeholder={pilotFields.school.placeholder}
                    value={form.school}
                    onChange={update("school")}
                    className={FIELD_CLASS}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pilot-admin" className={LABEL_CLASS}>
                      {pilotFields.admin.label}
                    </label>
                    <input
                      id="pilot-admin"
                      name="admin"
                      required
                      autoComplete={pilotFields.admin.autoComplete}
                      placeholder={pilotFields.admin.placeholder}
                      value={form.admin}
                      onChange={update("admin")}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="pilot-phone" className={LABEL_CLASS}>
                      {pilotFields.phone.label}
                    </label>
                    <input
                      id="pilot-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete={pilotFields.phone.autoComplete}
                      inputMode="tel"
                      placeholder={pilotFields.phone.placeholder}
                      value={form.phone}
                      onChange={update("phone")}
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pilot-students" className={LABEL_CLASS}>
                    {pilotFields.students.label}
                  </label>
                  <div className="relative">
                    <select
                      id="pilot-students"
                      name="students"
                      required
                      value={form.students}
                      onChange={update("students")}
                      className={cn(FIELD_CLASS, "appearance-none pr-10")}
                    >
                      <option value="" disabled>
                        {pilotFields.students.placeholder}
                      </option>
                      {pilotFields.students.options.map((range) => (
                        <option key={range} value={range} className="bg-[#0b0b0c] text-white">
                          {range}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-white/40"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={springSnappy}
                  className="group mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-black shadow-[0_12px_44px_-14px_rgba(255,255,255,0.55)] transition-colors hover:bg-white/90"
                >
                  {pilotCopy.submitLabel}
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </motion.button>
                <p className="pt-0.5 text-center text-xs text-white/35">{pilotCopy.footnote}</p>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
