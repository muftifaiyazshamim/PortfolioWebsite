"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { springSnappy } from "@/lib/motion";
import { site } from "@/lib/siteConfig";
import { usePilotModal } from "./PilotModalProvider";

type Variant = "solid" | "outline" | "inverse";
type Size = "sm" | "md" | "lg";

type Props = Omit<HTMLMotionProps<"button">, "type"> & {
  label?: string;
  variant?: Variant;
  size?: Size;
  withArrow?: boolean;
};

const VARIANTS: Record<Variant, string> = {
  solid:
    "bg-white text-black shadow-[0_12px_44px_-14px_rgba(255,255,255,0.55)] hover:bg-white/90 focus-visible:outline-white",
  outline:
    "border border-white/15 bg-white/[0.04] text-white hover:border-white/35 hover:bg-white/[0.09] focus-visible:outline-white",
  inverse: "bg-black text-white hover:bg-black/85 focus-visible:outline-black",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 gap-1.5 px-4 text-[13px]",
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-12 gap-2 px-6 text-[15px]",
};

/** Monochrome pill button with spring hover/tap micro-interactions; opens the pilot modal. */
export default function PilotButton({
  label = site.cta.nav,
  variant = "solid",
  size = "md",
  withArrow = true,
  className,
  onClick,
  ...rest
}: Props) {
  const { openPilot } = usePilotModal();

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={springSnappy}
      onClick={(event) => {
        onClick?.(event);
        openPilot();
      }}
      className={cn(
        "group inline-flex cursor-pointer items-center justify-center rounded-full font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {label}
      {withArrow && (
        <ArrowUpRight
          className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      )}
    </motion.button>
  );
}
