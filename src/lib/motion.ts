import { cubicBezier, type Transition, type Variants } from "framer-motion";

/** Signature easing curve: quick departure, long soft landing. */
export const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

/** Soft spring for surfaces, panels and modals. */
export const springSoft: Transition = { type: "spring", stiffness: 260, damping: 28, mass: 0.8 };

/** Snappier spring for buttons, chips and hover micro-interactions. */
export const springSnappy: Transition = { type: "spring", stiffness: 420, damping: 30, mass: 0.6 };

/** Shared reveal viewport: animate once, when 20% of the element is visible. */
export const VIEWPORT = { once: true, amount: 0.2 } as const;

/** Staggered fade-up building blocks (GPU-only: opacity + translateY). */
export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};
