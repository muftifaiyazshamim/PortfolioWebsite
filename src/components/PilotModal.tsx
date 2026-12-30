"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { smoothScroll } from "@/lib/lenisInstance";
import { site } from "@/lib/siteConfig";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

type PilotForm = {
  school: string;
  admin: string;
  phone: string;
  students: string;
};

const EMPTY_FORM: PilotForm = { school: "", admin: "", phone: "", students: "" };

const STUDENT_RANGES = ["Under 100", "100 – 300", "300 – 600", "600 – 1,000", "Over 1,000"];

const LABEL_CLASS = "mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-white/50";
const FIELD_CLASS =
  "w-full rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3 text-base text-white placeholder:text-white/30 outline-none transition focus:border-white focus:bg-white/[0.08]";

export default function PilotModal({ isOpen, onClose }: Props) {
  const [form, setForm] = useState<PilotForm>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setForm(EMPTY_FORM);
    setSubmitted(false);
    onClose();
  }, [onClose]);

  // Focus management, Escape handling and scroll locking — all browser APIs stay inside this effect.
  useEffect(() => {
    if (!isOpen) return;

    const active = document.activeElement;
    restoreFocusRef.current = active instanceof HTMLElement ? active : null;

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    const lenis = smoothScroll.get();
    lenis?.stop();

    firstFieldRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      html.style.overflow = previousOverflow;
      lenis?.start();
      restoreFocusRef.current?.focus();
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  const update =
    (key: keyof PilotForm) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pilot-modal-title"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={close}
        className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-sm animate-fade-in"
      />

      <div
        className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-[#0a0a0a] p-6 text-white shadow-[0_40px_120px_-24px_rgba(255,255,255,0.18)] sm:p-8 animate-pop-in"
        data-lenis-prevent
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/30 hover:text-white"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="flex flex-col items-center py-4 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-white text-black">
              <Check className="size-7" aria-hidden="true" />
            </span>
            <h2 id="pilot-modal-title" className="mt-6 text-2xl font-semibold tracking-tight">
              Pilot request received
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
              {form.admin ? `Thanks, ${form.admin}. ` : "Thanks. "}
              We will contact {form.school ? form.school : "your school"} within one business day to
              schedule your 14-day pilot.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-8 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-white px-8 text-sm font-semibold text-black transition-colors hover:bg-white/90"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/50">
              {site.cta.nav}
            </p>
            <h2 id="pilot-modal-title" className="mt-3 text-2xl font-semibold tracking-tight">
              Start your 14-day school pilot
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Tell us about your school and we will call you back within one business day.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="pilot-school" className={LABEL_CLASS}>
                  School Name
                </label>
                <input
                  ref={firstFieldRef}
                  id="pilot-school"
                  name="school"
                  required
                  autoComplete="organization"
                  placeholder="e.g. Hillcrest Secondary School"
                  value={form.school}
                  onChange={update("school")}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="pilot-admin" className={LABEL_CLASS}>
                  Principal / Admin Name
                </label>
                <input
                  id="pilot-admin"
                  name="admin"
                  required
                  autoComplete="name"
                  placeholder="Full name"
                  value={form.admin}
                  onChange={update("admin")}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="pilot-phone" className={LABEL_CLASS}>
                  Phone / WhatsApp
                </label>
                <input
                  id="pilot-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+1 555 000 0000"
                  value={form.phone}
                  onChange={update("phone")}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="pilot-students" className={LABEL_CLASS}>
                  Student Count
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
                      Select a range
                    </option>
                    {STUDENT_RANGES.map((range) => (
                      <option key={range} value={range} className="bg-[#0a0a0a] text-white">
                        {range}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-white/50"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-white text-base font-semibold text-black transition-colors hover:bg-white/90"
              >
                {site.cta.nav}
              </button>
              <p className="text-center text-xs text-white/40">
                No commitment. We only use your details to schedule the pilot.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
