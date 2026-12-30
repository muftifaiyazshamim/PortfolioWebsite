"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import PilotModal from "./PilotModal";

type PilotModalContextValue = { openPilot: () => void };

const PilotModalContext = createContext<PilotModalContextValue | null>(null);

/**
 * Client boundary that owns the "Book a Pilot" modal state.
 * Server Components passed as children can render <PilotButton /> anywhere in the tree.
 */
export function PilotModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openPilot = useCallback(() => setIsOpen(true), []);
  const closePilot = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ openPilot }), [openPilot]);

  return (
    <PilotModalContext.Provider value={value}>
      {children}
      <PilotModal isOpen={isOpen} onClose={closePilot} />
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
