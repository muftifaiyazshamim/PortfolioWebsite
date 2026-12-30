import type Lenis from "lenis";

/**
 * Module-level handle to the live Lenis instance.
 * The instance is created inside an effect in <LiveVideoExperience>; other client UI
 * (e.g. the pilot modal) reads it here to pause / resume smooth scrolling without prop drilling.
 */
let instance: Lenis | null = null;

export const smoothScroll = {
  set(next: Lenis | null): void {
    instance = next;
  },
  get(): Lenis | null {
    return instance;
  },
};
