"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/lib/siteConfig";
import { usePilotModal } from "./PilotModalProvider";

type Variant = "solid" | "outline" | "inverse";
type Size = "sm" | "md" | "lg";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  label?: string;
  variant?: Variant;
  size?: Size;
};

const VARIANTS: Record<Variant, string> = {
  solid: "bg-white text-black hover:bg-white/90 active:bg-white/80 focus-visible:outline-white",
  outline:
    "border border-white/30 text-white hover:border-white hover:bg-white/10 focus-visible:outline-white",
  inverse:
    "border border-black/20 bg-black text-white hover:bg-black/85 focus-visible:outline-black",
};

const SIZES: Record<Size, string> = {
  sm: "h-10 px-5 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
};

/** Monochrome pill button that opens the pilot modal from anywhere in the tree. */
export default function PilotButton({
  label = site.cta.nav,
  variant = "solid",
  size = "md",
  className,
  onClick,
  ...rest
}: Props) {
  const { openPilot } = usePilotModal();

  return (
    <button
      type="button"
      onClick={(event) => {
        onClick?.(event);
        openPilot();
      }}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {label}
    </button>
  );
}
