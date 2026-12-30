"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import PilotModal from "./PilotModal";

type PilotModalContextValue = { openPilot: () => void };

const PilotModalContext = createContext<PilotModalContextValue | null>(null);

/**
 * Client boundary that owns the "Book a Pilot" modal state.
 * Also sets the global reduced-motion policy ("user") for every Framer Motion animation below it.
 */
export function PilotModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openPilot = useCallback(() => setIsOpen(true), []);
  const closePilot = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ openPilot }), [openPilot]);

  return (
    <PilotModalContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        {children}
        <AnimatePresence>
          {isOpen && <PilotModal key="pilot-modal" onClose={closePilot} />}
        </AnimatePresence>
      </MotionConfig>
    </PilotModalContext.Provider>
  );
}

export function usePilotModal(): PilotModalContextValue {
  const context = useContext(PilotModalContext);
  if (!context) {
    throw new Error("usePilotModal must be used inside <PilotModalProvider>.");
  }
  return context;
}
