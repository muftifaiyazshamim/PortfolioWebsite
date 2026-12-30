"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Lenis from "lenis";
import { ArrowDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { smoothScroll } from "@/lib/lenisInstance";
import { springSnappy } from "@/lib/motion";
import { storyBeats, type StoryBeat, type StoryBeatItem } from "@/lib/siteConfig";
import PilotButton from "./PilotButton";

const VIDEO_SRC = "/video/bg-live.mp4";
const POSTER_SRC = "/video/bg-poster.webp";

/** Share of each beat's scroll window used to fade/translate in and out. */
const BEAT_FADE = 0.04;
/** Share of the 650vh journey that is actually scrolled: (650vh − 100vh) / 650vh. */
const SCROLLABLE_SHARE = 550 / 650;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** One frame at 60fps is ≈ 0.0167s — ignore sub-frame seeks so the video is never hammered. */
const SEEK_EPSILON = 0.016;
/** Cursor-tracking parallax range in pixels (±). */
const PARALLAX_PX = 10;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Scroll offset (as % of the section) at which a beat is comfortably on screen — used for navbar anchors. */
function anchorTop(beat: StoryBeat): string {
  return ((beat.start + 0.04) * SCROLLABLE_SHARE * 100).toFixed(2);
}

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Hydration-safe `prefers-reduced-motion`: server snapshot is false, the live snapshot reads matchMedia. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

/* -------------------------------------------------------------------------- */
/*  Scroll-driven beat curves (pure values consumed by useTransform)          */
/* -------------------------------------------------------------------------- */

type BeatCurve = { input: number[]; opacity: number[]; y: number[]; scale: number[] };

function beatCurve(beat: StoryBeat): BeatCurve {
  if (beat.start <= 0) {
    return {
      input: [0, beat.end - BEAT_FADE, beat.end],
      opacity: [1, 1, 0],
      y: [0, 0, -56],
      scale: [1, 1, 0.97],
    };
  }
  if (beat.end >= 1) {
    return {
      input: [beat.start, beat.start + BEAT_FADE, 1],
      opacity: [0, 1, 1],
      y: [56, 0, 0],
      scale: [0.96, 1, 1],
    };
  }
  return {
    input: [beat.start, beat.start + BEAT_FADE, beat.end - BEAT_FADE, beat.end],
    opacity: [0, 1, 1, 0],
    y: [56, 0, 0, -56],
    scale: [0.96, 1, 1, 0.97],
  };
}

/* -------------------------------------------------------------------------- */
/*  Shared monochrome surface styles                                          */
/* -------------------------------------------------------------------------- */

const SIDE_COLUMN = "w-full max-w-[22rem] lg:w-[27vw] lg:max-w-[26rem]";
const PLAIN_SURFACE =
  "rounded-3xl border border-white/10 bg-black/60 p-6 backdrop-blur-xl lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none";
const GLASS_SURFACE =
  "rounded-3xl border border-white/10 bg-white/[0.055] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_32px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl";
/** Split beat: a 2×2 grid below lg; two side columns with a clear centre at lg+. */
const SPLIT_PLACEMENT = [
  "lg:col-start-1 lg:row-start-2",
  "lg:col-start-1 lg:row-start-3",
  "lg:col-start-3 lg:row-start-2",
  "lg:col-start-3 lg:row-start-3",
] as const;

/* -------------------------------------------------------------------------- */
/*  Presentational pieces                                                     */
/* -------------------------------------------------------------------------- */

function Eyebrow({ children, centered = false }: { children: string; centered?: boolean }) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-white/45",
        centered && "justify-center",
      )}
    >
      {!centered && <span aria-hidden="true" className="h-px w-6 bg-white/30" />}
      {children}
    </p>
  );
}

function BeatHeading({ beat, centered = false }: { beat: StoryBeat; centered?: boolean }) {
  const size = beat.display
    ? centered
      ? "text-4xl leading-[1.04] sm:text-6xl lg:text-7xl xl:text-[5.1rem]"
      : "text-[2.3rem] leading-[1.05] sm:text-[2.5rem] lg:text-[2.4rem] xl:text-[3.05rem] 2xl:text-[3.7rem]"
    : "text-[1.85rem] leading-[1.1] sm:text-[2.2rem] lg:text-[2rem] xl:text-[2.35rem]";

  return (
    <>
      <Eyebrow centered={centered}>{beat.eyebrow}</Eyebrow>
      <h2
        id={`beat-${beat.id}`}
        className={cn(
          "mt-4 text-balance font-semibold tracking-[-0.035em] text-white",
          size,
        )}
      >
        {beat.title}
      </h2>
    </>
  );
}

/** Compact row used inside the "problem" glass card. */
function BeatRow({ item, alwaysDescribe = false }: { item: StoryBeatItem; alwaysDescribe?: boolean }) {
  const Icon: LucideIcon = item.icon;
  return (
    <motion.li whileHover={{ x: 3 }} transition={springSnappy} className="group flex items-start gap-3.5">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-colors duration-300 group-hover:bg-white group-hover:text-black">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-white">
          {item.title}
        </h3>
        <p
          className={cn(
            "mt-1 text-[13.5px] leading-relaxed text-white/55",
            !alwaysDescribe && "hidden tall:block",
          )}
        >
          {item.description}
        </p>
      </div>
    </motion.li>
  );
}

/** Frosted feature card used by the split "Core SaaS" beat. */
function BeatCard({ item, className }: { item: StoryBeatItem; className?: string }) {
  const Icon: LucideIcon = item.icon;
  return (
    <motion.li
      whileHover={{ y: -3 }}
      transition={springSnappy}
      className={cn(
        "group relative flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.07),0_20px_50px_-24px_rgba(0,0,0,0.8)] backdrop-blur-2xl transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.08]",
        className,
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-colors duration-300 group-hover:bg-white group-hover:text-black">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-white">
          {item.title}
        </h3>
        <p className="mt-1.5 hidden text-[13.5px] leading-relaxed text-white/55 tall:block">
          {item.description}
        </p>
      </div>
    </motion.li>
  );
}

/** Minimal item used by the plain "Custom Software Layer" beat. */
function BeatItem({ item, alwaysDescribe = false }: { item: StoryBeatItem; alwaysDescribe?: boolean }) {
  const Icon: LucideIcon = item.icon;
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-white/90">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-medium leading-snug text-white">{item.title}</h3>
        <p
          className={cn(
            "mt-1 text-[13px] leading-relaxed text-white/55",
            !alwaysDescribe && "hidden tall:block",
          )}
        >
          {item.description}
        </p>
      </div>
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/*  Scroll-synced beat layer (Framer Motion useTransform on the smooth spring) */
/* -------------------------------------------------------------------------- */

function BeatLayer({
  beat,
  index,
  progress,
}: {
  beat: StoryBeat;
  index: number;
  progress: MotionValue<number>;
}) {
  const curve = beatCurve(beat);
  const opacity = useTransform(progress, curve.input, curve.opacity);
  const y = useTransform(progress, curve.input, curve.y);
  const scale = useTransform(progress, curve.input, curve.scale);
  const visibility = useTransform(opacity, (value): "visible" | "hidden" =>
    value > 0.02 ? "visible" : "hidden",
  );

  const isHero = index === 0;
  const isSplit = beat.align === "split";
  const isClosing = beat.align === "center";

  const body = beat.body ? (
    <p
      className={cn(
        "mt-5 text-[15px] leading-relaxed text-white/60",
        isClosing && "mx-auto max-w-xl",
      )}
    >
      {beat.body}
    </p>
  ) : null;

  return (
    <motion.article
      data-beat={beat.id}
      aria-labelledby={`beat-${beat.id}`}
      style={{ opacity, y, scale, visibility }}
      className={cn(
        "beat-article pointer-events-none absolute inset-0 flex items-center px-5 lg:px-[5.5vw]",
        beat.align === "left" && "justify-start",
        beat.align === "right" && "justify-end",
        beat.align === "center" && "justify-center bg-black/70 text-center backdrop-blur-[3px]",
      )}
    >
      {isSplit ? (
        <div className="pointer-events-auto grid w-full grid-cols-2 gap-3 lg:grid-cols-[minmax(0,24vw)_1fr_minmax(0,24vw)] lg:items-start lg:gap-x-8 lg:gap-y-3">
          <div className="col-span-2 rounded-3xl border border-white/10 bg-black/60 p-5 backdrop-blur-xl sm:p-6 lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <BeatHeading beat={beat} />
            {body}
          </div>
          <ul className="contents">
            {(beat.items ?? []).map((item, itemIndex) => (
              <BeatCard key={item.title} item={item} className={SPLIT_PLACEMENT[itemIndex]} />
            ))}
          </ul>
        </div>
      ) : (
        <>
          <div
            className={cn(
              "pointer-events-auto",
              isClosing ? "mx-auto w-full max-w-3xl" : SIDE_COLUMN,
              beat.tone === "plain" && PLAIN_SURFACE,
              beat.tone === "glass" && cn(GLASS_SURFACE, "p-6 lg:p-8"),
            )}
          >
            <BeatHeading beat={beat} centered={isClosing} />
            {body}
            {beat.items && beat.tone === "glass" && (
              <ul className="mt-6 space-y-4 lg:mt-7">
                {beat.items.map((item) => (
                  <BeatRow key={item.title} item={item} />
                ))}
              </ul>
            )}
            {beat.items && beat.tone === "plain" && (
              <ul className="mt-7 grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-1 lg:gap-y-4">
                {beat.items.map((item) => (
                  <BeatItem key={item.title} item={item} />
                ))}
              </ul>
            )}
            {beat.cta && <PilotButton label={beat.cta} size="lg" className="mt-8" />}
          </div>

          {isHero && (
            <div
              aria-hidden="true"
              className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.3em] text-white/35"
            >
              <span>Scroll</span>
              <span className="relative h-9 w-px overflow-hidden bg-white/15">
                <motion.span
                  className="absolute inset-x-0 top-0 h-full bg-white/80"
                  animate={{ y: ["-100%", "100%"] }}
                  transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.2 }}
                />
              </span>
              <ArrowDown className="size-3" />
            </div>
          )}
        </>
      )}
    </motion.article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reduced-motion fallback: crisp static poster + beats in normal flow       */
/* -------------------------------------------------------------------------- */

function StaticBeat({ beat }: { beat: StoryBeat }) {
  const isGlass = beat.tone === "glass";
  const items = beat.items ?? [];

  return (
    <article
      id={beat.anchorId ?? `beat-${beat.id}`}
      aria-labelledby={`beat-${beat.id}`}
      className="scroll-mt-28"
    >
      <div className={cn(isGlass && cn(GLASS_SURFACE, "p-6 sm:p-8"))}>
        <BeatHeading beat={beat} />
        {beat.body && (
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/60 sm:text-base">
            {beat.body}
          </p>
        )}
        {items.length > 0 && isGlass && (
          <ul className="mt-6 space-y-4">
            {items.map((item) => (
              <BeatRow key={item.title} item={item} alwaysDescribe />
            ))}
          </ul>
        )}
        {items.length > 0 && !isGlass && (
          <ul className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {items.map((item) => (
              <BeatItem key={item.title} item={item} alwaysDescribe />
            ))}
          </ul>
        )}
        {beat.cta && <PilotButton label={beat.cta} size="lg" className="mt-8" />}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main experience                                                           */
/* -------------------------------------------------------------------------- */

export default function LiveVideoExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Scroll progress of the 650vh journey (0 at the top, 1 at the bottom), piped through a spring.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.35,
    restDelta: 0.001,
  });

  // Idle motion (GPU only): cursor parallax ±10px + spotlight background that trails the pointer.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(useTransform(pointerX, [-1, 1], [-PARALLAX_PX, PARALLAX_PX]), {
    stiffness: 90,
    damping: 22,
    mass: 0.6,
  });
  const parallaxY = useSpring(useTransform(pointerY, [-1, 1], [-PARALLAX_PX, PARALLAX_PX]), {
    stiffness: 90,
    damping: 22,
    mass: 0.6,
  });
  const spotlightX = useSpring(0, { stiffness: 100, damping: 24, mass: 0.5 });
  const spotlightY = useSpring(0, { stiffness: 100, damping: 24, mass: 0.5 });
  const spotlightBackground = useMotionTemplate`radial-gradient(600px circle at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0) 62%)`;

  // Pointer tracking for the idle parallax + spotlight.
  useEffect(() => {
    if (prefersReducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    spotlightX.set(window.innerWidth / 2);
    spotlightY.set(window.innerHeight * 0.45);

    const handlePointerMove = (event: PointerEvent) => {
      pointerX.set(clamp((event.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1));
      pointerY.set(clamp((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1));
      spotlightX.set(event.clientX);
      spotlightY.set(event.clientY);
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [prefersReducedMotion, pointerX, pointerY, spotlightX, spotlightY]);

  // Lenis smooth wheel scrolling with clean teardown (skipped entirely for reduced motion).
  useEffect(() => {
    if (prefersReducedMotion) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: true });
    smoothScroll.set(lenis);
    return () => {
      lenis.destroy();
      smoothScroll.set(null);
    };
  }, [prefersReducedMotion]);

  // Native <video> scrub engine: one rAF loop, guarded seeks, in-memory Blob source.
  useEffect(() => {
    if (prefersReducedMotion) return;
    const video = videoRef.current;
    const stage = stageRef.current;
    if (!video || !stage) return;

    // Ensure the element is muted even if SSR dropped the attribute (autoplay/seek policies).
    video.muted = true;
    video.defaultMuted = true;

    // Reset to the streamed source so Strict Mode remounts / HMR never inherit a revoked Blob URL.
    if (video.getAttribute("src") !== VIDEO_SRC) {
      video.src = VIDEO_SRC;
      video.load();
    }

    let rafId = 0;
    let running = false;
    let isPageVisible = document.visibilityState === "visible";
    let isStageVisible = true;
    let disposed = false;
    let blobUrl: string | null = null;
    const controller = new AbortController();

    /** Only seek on safe boundaries: decoded data, not already seeking, finite duration, meaningful delta. */
    const seekToProgress = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const targetTime = clamp(smoothProgress.get(), 0, 1) * duration;
      if (
        video.readyState >= 2 &&
        !video.seeking &&
        Number.isFinite(video.duration) &&
        Math.abs(video.currentTime - targetTime) > SEEK_EPSILON
      ) {
        video.currentTime = targetTime;
      }
    };

    const tick = () => {
      if (!running) return;
      seekToProgress();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || disposed || !isPageVisible || !isStageVisible) return;
      running = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      window.cancelAnimationFrame(rafId);
    };

    // Paint the right frame as soon as the first decodable data arrives.
    const handleLoadedData = () => seekToProgress();
    video.addEventListener("loadeddata", handleLoadedData);
    if (video.readyState >= 2) seekToProgress();

    /**
     * Background fetch of the same video into a local Blob URL. Once swapped in, every
     * `video.currentTime` seek is served from memory with zero network / range-request latency.
     */
    const bufferVideoInMemory = async () => {
      try {
        const response = await fetch(VIDEO_SRC, { signal: controller.signal });
        if (!response.ok) return;
        const blob = await response.blob();
        if (disposed || controller.signal.aborted) return;

        const url = URL.createObjectURL(blob);
        blobUrl = url;
        /** Keep the visible position when swapping sources, then let the loop fine-tune to scroll. */
        const resumeAt = Number.isFinite(video.duration) ? video.currentTime : 0;

        video.pause();
        video.src = url;
        video.load();

        video.addEventListener(
          "loadedmetadata",
          () => {
            if (disposed) return;
            const duration = video.duration;
            if (Number.isFinite(duration) && duration > 0) {
              video.currentTime = clamp(resumeAt, 0, Math.max(0, duration - 0.001));
            }
          },
          { once: true },
        );
      } catch {
        // Aborted or offline: keep scrubbing from the streamed source; nothing to clean up.
      }
    };
    void bufferVideoInMemory();

    // Pause the loop while the tab is hidden.
    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState === "visible";
      if (isPageVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Pause the loop while the sticky stage is offscreen.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isStageVisible = entry.isIntersecting;
        if (isStageVisible) {
          seekToProgress();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 },
    );
    observer.observe(stage);

    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      controller.abort();
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      video.removeEventListener("loadeddata", handleLoadedData);
      if (blobUrl) {
        if (video.src === blobUrl) {
          video.removeAttribute("src");
          video.load();
        }
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [prefersReducedMotion, smoothProgress]);

  // Reduced motion: crisp static poster, native scrolling, every beat visible in normal flow.
  if (prefersReducedMotion) {
    return (
      <MotionConfig reducedMotion="user">
        <section aria-label="Product story" className="relative bg-black">
          <div className="relative h-[62vh] min-h-[320px] overflow-hidden bg-black">
            <Image
              src={POSTER_SRC}
              alt=""
              aria-hidden="true"
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
            <div aria-hidden="true" className="vignette pointer-events-none absolute inset-0" />
          </div>
          <div className="mx-auto flex max-w-5xl flex-col gap-14 px-5 py-16 sm:px-8 lg:gap-20 lg:py-24">
            {storyBeats.map((beat) => (
              <StaticBeat key={beat.id} beat={beat} />
            ))}
          </div>
        </section>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        aria-label="Product story"
        className="relative h-[650vh] bg-black"
      >
        {/* Sticky full-viewport native <video> stage */}
        <div ref={stageRef} className="sticky top-0 z-0 h-dvh overflow-hidden bg-black">
          {/* Cursor parallax (Framer Motion springs, ±10px) → breathing scale → native video */}
          <motion.div
            style={{ x: parallaxX, y: parallaxY }}
            className="absolute inset-0 transform-gpu will-change-transform"
          >
            <motion.div
              className="absolute inset-0 transform-gpu will-change-transform"
              animate={{ scale: [1.045, 1.07, 1.045] }}
              transition={{ duration: 12, ease: "easeInOut", repeat: Infinity }}
            >
              <video
                ref={videoRef}
                src={VIDEO_SRC}
                poster={POSTER_SRC}
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            </motion.div>
          </motion.div>

          {/* Seamless #000000 edge vignette */}
          <div aria-hidden="true" className="vignette pointer-events-none absolute inset-0" />

          {/* Soft white spotlight trailing the cursor */}
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBackground }}
            className="pointer-events-none absolute inset-0 mix-blend-screen"
          />
        </div>

        {/* Navbar anchors placed at the exact scroll position where each beat is on screen */}
        {storyBeats
          .filter((beat) => beat.anchorId)
          .map((beat) => (
            <div
              key={beat.anchorId}
              id={beat.anchorId}
              aria-hidden="true"
              className="absolute left-0 h-px w-px"
              style={{ top: `${anchorTop(beat)}%` }}
            />
          ))}

        {/* Story beats overlay: stacked over the stage while sticky */}
        <div className="pointer-events-none sticky top-0 z-10 -mt-[100dvh] h-dvh">
          {storyBeats.map((beat, index) => (
            <BeatLayer key={beat.id} beat={beat} index={index} progress={smoothProgress} />
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
