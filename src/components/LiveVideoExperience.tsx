"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { smoothScroll } from "@/lib/lenisInstance";
import { storyBeats, type StoryBeat, type StoryBeatItem } from "@/lib/siteConfig";
import PilotButton from "./PilotButton";

type Props = {
  /** Number of `.webp` frames in /public/frames, counted by the Server Component. */
  frameCount: number;
};

const FRAME_URL = (index: number) => `/frames/frame_${String(index + 1).padStart(4, "0")}.webp`;

/** Progressive loading: frame 1 instantly, the first 35 right away, the rest in background batches of 15. */
const INITIAL_BATCH_SIZE = 35;
const BACKGROUND_BATCH_SIZE = 15;

const MAX_DEVICE_PIXEL_RATIO = 2;
/** Cursor parallax range in pixels (±). */
const PARALLAX_RANGE_PX = 10;
/** ScrollTrigger smoothing applied to the frame timeline and the story beats. */
const SCRUB = 0.6;
/** Duration (as a share of the journey) of each beat fade. */
const FADE = 0.04;
/** After this many ms without pointer movement the idle drift takes over. */
const IDLE_DELAY_MS = 2500;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Share of the 650vh journey that is actually scrolled: (650vh − 100vh) / 650vh. */
const SCROLLABLE_SHARE = 550 / 650;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Scroll offset (as % of the section) at which a beat is comfortably on screen — used for navbar anchors. */
function anchorTop(beat: StoryBeat): string {
  return ((beat.start + 0.04) * SCROLLABLE_SHARE * 100).toFixed(2);
}

function BeatIcon({ icon: Icon, size = "md" }: { icon: LucideIcon; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-white",
        size === "md" ? "size-9" : "size-8",
      )}
    >
      <Icon className={size === "md" ? "size-4" : "size-3.5"} aria-hidden="true" />
    </span>
  );
}

/** Frosted feature card used by the glass beats. */
function BeatCard({
  item,
  compactOnMobile = false,
  className,
}: {
  item: StoryBeatItem;
  compactOnMobile?: boolean;
  className?: string;
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md",
        compactOnMobile && "p-3 sm:p-4",
        className,
      )}
    >
      <BeatIcon icon={item.icon} />
      <div className="min-w-0">
        <h4 className="text-sm font-semibold leading-snug text-white">{item.title}</h4>
        <p
          className={cn(
            "mt-1 text-sm leading-relaxed text-white/60",
            compactOnMobile && "hidden lg:block",
          )}
        >
          {item.description}
        </p>
      </div>
    </li>
  );
}

/** Compact item used by the plain (text) beats. */
function BeatItem({ item }: { item: StoryBeatItem }) {
  return (
    <li className="flex items-start gap-3">
      <BeatIcon icon={item.icon} size="sm" />
      <div className="min-w-0">
        <h4 className="text-sm font-semibold leading-snug text-white">{item.title}</h4>
        <p className="mt-1 text-sm leading-relaxed text-white/60">{item.description}</p>
      </div>
    </li>
  );
}

function BeatHeading({ beat }: { beat: StoryBeat }) {
  return (
    <>
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/50">{beat.eyebrow}</p>
      <h2
        id={`beat-${beat.id}`}
        className={cn(
          "mt-3 font-semibold tracking-tight text-white",
          beat.display
            ? "beat-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl"
            : "text-3xl leading-[1.1] sm:text-4xl lg:text-[2.6rem]",
        )}
      >
        {beat.title}
      </h2>
    </>
  );
}

/** Placement helpers for the split beat: a 2×2 grid below lg, two side columns with a clear centre at lg+. */
const SPLIT_PLACEMENT = [
  "lg:col-start-1 lg:row-start-2",
  "lg:col-start-1 lg:row-start-3",
  "lg:col-start-3 lg:row-start-2",
  "lg:col-start-3 lg:row-start-3",
];

function renderBeat(beat: StoryBeat, index: number) {
  const isHero = index === 0;
  const isSplit = beat.align === "split";

  const articleClass = cn(
    "beat-article pointer-events-none absolute inset-0 flex items-center px-5 py-20 lg:px-[5vw]",
    beat.align === "left" && "justify-start",
    beat.align === "right" && "justify-end",
    beat.align === "center" && "justify-center text-center",
    beat.tone === "overlay" && "bg-black/70 backdrop-blur-[2px]",
    // Hidden until GSAP reveals them; always visible when motion is reduced.
    !isHero && "invisible opacity-0",
    "motion-reduce:static motion-reduce:pointer-events-auto motion-reduce:visible motion-reduce:opacity-100 motion-reduce:py-10",
  );

  const contentClass = cn(
    "pointer-events-auto",
    !isSplit && beat.align !== "center" && "w-full max-w-[22rem] lg:w-[27vw] lg:max-w-[26rem]",
    beat.align === "center" && "mx-auto w-full max-w-2xl",
    beat.tone === "plain" &&
      "rounded-2xl border border-white/10 bg-black/60 p-5 backdrop-blur-md lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none",
    beat.tone === "glass" && "rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md lg:p-7",
  );

  const heading = <BeatHeading beat={beat} />;
  const body = beat.body && (
    <p className="mt-4 text-base leading-relaxed text-white/65">{beat.body}</p>
  );
  const cta = beat.cta && <PilotButton label={beat.cta} size="lg" className="mt-8" />;

  return (
    <article key={beat.id} data-beat={index} aria-labelledby={`beat-${beat.id}`} className={articleClass}>
      {isSplit ? (
        <div
          data-beat-content
          className="pointer-events-auto grid w-full grid-cols-2 gap-3 lg:grid-cols-[minmax(0,24vw)_1fr_minmax(0,24vw)] lg:items-start lg:gap-x-8 lg:gap-y-3"
        >
          <div className="col-span-2 rounded-2xl border border-white/10 bg-black/60 p-4 backdrop-blur-md sm:p-5 lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            {heading}
            {body}
          </div>
          <ul className="contents">
            {(beat.items ?? []).map((item, itemIndex) => (
              <BeatCard
                key={item.title}
                item={item}
                compactOnMobile
                className={SPLIT_PLACEMENT[itemIndex]}
              />
            ))}
          </ul>
        </div>
      ) : (
        <>
          <div data-beat-content className={cn(contentClass, isHero && "animate-rise-in motion-reduce:animate-none")}>
            {heading}
            {body}
            {beat.items && beat.tone === "glass" && (
              <ul className="mt-6 space-y-3">
                {beat.items.map((item) => (
                  <BeatCard key={item.title} item={item} />
                ))}
              </ul>
            )}
            {beat.items && beat.tone === "plain" && (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
                {beat.items.map((item) => (
                  <BeatItem key={item.title} item={item} />
                ))}
              </ul>
            )}
            {cta}
          </div>
          {isHero && (
            <div
              aria-hidden="true"
              className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-white/40 motion-reduce:hidden"
            >
              <span>Scroll</span>
              <span className="relative h-10 w-px overflow-hidden bg-white/20">
                <span className="absolute inset-0 animate-scroll-cue bg-white motion-reduce:animate-none" />
              </span>
              <ArrowDown className="size-3.5" />
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default function LiveVideoExperience({ frameCount }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const spotlight = spotlightRef.current;
    if (!section || !stage || !wrapper || !canvas || !spotlight) return;
    const context2d = canvas.getContext("2d");
    if (!context2d) return;

    // ------------------------------------------------------------------ frame engine
    const total = Math.max(frameCount, 1);
    const lastIndex = total - 1;
    const frames: (HTMLImageElement | null)[] = new Array<HTMLImageElement | null>(total).fill(null);
    let cancelled = false;
    let targetIndex = 0; // frame requested by scroll progress
    let drawnIndex = -1; // frame currently painted on the canvas
    let stageWidth = 0;
    let stageHeight = 0;
    let rafId = 0;

    const drawFrame = (index: number) => {
      drawnIndex = index;
      context2d.fillStyle = "#000000";
      context2d.fillRect(0, 0, stageWidth, stageHeight);
      const image = frames[index];
      if (!image || !image.naturalWidth || !image.naturalHeight) return;
      // object-fit: cover
      const scale = Math.max(stageWidth / image.naturalWidth, stageHeight / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context2d.drawImage(image, (stageWidth - width) / 2, (stageHeight - height) / 2, width, height);
    };

    /** Nearest decoded frame to the requested one — the canvas never flickers to black. */
    const resolveFrame = (requested: number) => {
      if (frames[requested]) return requested;
      for (let i = requested - 1; i >= 0; i -= 1) if (frames[i]) return i;
      for (let i = requested + 1; i < total; i += 1) if (frames[i]) return i;
      return -1;
    };

    /** Paints only when the frame index actually changes. */
    const paint = () => {
      if (drawnIndex === targetIndex) return;
      const index = resolveFrame(targetIndex);
      if (index !== -1 && index !== drawnIndex) drawFrame(index);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      stageWidth = stage.clientWidth;
      stageHeight = stage.clientHeight;
      canvas.width = Math.max(1, Math.round(stageWidth * dpr));
      canvas.height = Math.max(1, Math.round(stageHeight * dpr));
      context2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawnIndex = -1; // force a repaint at the new size
      paint();
    };

    const loadFrame = (index: number) =>
      new Promise<void>((resolve) => {
        if (frames[index]) {
          resolve();
          return;
        }
        const image = new Image();
        image.decoding = "async";
        const markReady = () => {
          if (!cancelled) {
            frames[index] = image;
            paint();
          }
          resolve();
        };
        image.onerror = () => resolve();
        image.src = FRAME_URL(index);
        const decoded = image.decode();
        if (decoded && typeof decoded.then === "function") {
          decoded.then(markReady, () => resolve());
        } else {
          image.onload = markReady;
        }
      });

    const nextFrame = () =>
      new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => resolve());
      });

    const preloadFrames = async (mode: "live" | "static") => {
      await loadFrame(0); // hero frame → first paint
      if (mode === "static" || cancelled) return;
      const initial = Array.from(
        { length: Math.min(INITIAL_BATCH_SIZE - 1, lastIndex) },
        (_, i) => i + 1,
      );
      await Promise.all(initial.map(loadFrame));
      const remaining = Array.from(
        { length: Math.max(0, lastIndex - INITIAL_BATCH_SIZE + 1) },
        (_, i) => i + INITIAL_BATCH_SIZE,
      );
      for (let i = 0; i < remaining.length; i += BACKGROUND_BATCH_SIZE) {
        if (cancelled) return;
        await Promise.all(remaining.slice(i, i + BACKGROUND_BATCH_SIZE).map(loadFrame));
        await nextFrame(); // yield to the browser so batches never block interaction
      }
    };

    // ------------------------------------------------------------------ idle motion
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, lastMove: 0 };
    const spot = { x: Number.NaN, y: Number.NaN, targetX: Number.NaN, targetY: Number.NaN };
    /** Set by the live mode: copies the scrubbed scroll progress into `targetIndex`. */
    let syncProgress: (() => void) | null = null;

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = clamp((event.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
      pointer.targetY = clamp((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
      pointer.lastMove = event.timeStamp;
      spot.targetX = event.clientX;
      spot.targetY = event.clientY;
    };

    const renderLoop = (now: number) => {
      syncProgress?.();
      paint();

      const idle = now - pointer.lastMove > IDLE_DELAY_MS;
      const centerX = stageWidth / 2;
      const centerY = stageHeight / 2;

      // Cursor-tracking parallax (±10px) with a slow drift while the cursor rests.
      const px = idle ? Math.sin(now * 0.00023) * 0.35 : pointer.targetX;
      const py = idle ? Math.cos(now * 0.00019) * 0.35 : pointer.targetY;
      pointer.x += (px - pointer.x) * 0.06;
      pointer.y += (py - pointer.y) * 0.06;
      wrapper.style.transform = `translate3d(${(pointer.x * PARALLAX_RANGE_PX).toFixed(2)}px, ${(pointer.y * PARALLAX_RANGE_PX).toFixed(2)}px, 0)`;

      // Soft spotlight trailing the cursor.
      const sx = idle ? centerX + Math.sin(now * 0.00017) * stageWidth * 0.18 : spot.targetX;
      const sy = idle ? centerY + Math.cos(now * 0.00013) * stageHeight * 0.18 : spot.targetY;
      if (Number.isNaN(spot.x) || Number.isNaN(spot.y)) {
        spot.x = sx;
        spot.y = sy;
      }
      spot.x += (sx - spot.x) * 0.08;
      spot.y += (sy - spot.y) * 0.08;
      spotlight.style.setProperty("--spot-x", `${spot.x.toFixed(1)}px`);
      spotlight.style.setProperty("--spot-y", `${spot.y.toFixed(1)}px`);

      rafId = window.requestAnimationFrame(renderLoop);
    };

    // ------------------------------------------------------------------ modes
    /** Reduced motion: a static poster frame, native scrolling, all beats visible in normal flow. */
    const setupStatic = (): (() => void) => {
      void preloadFrames("static");
      return () => {};
    };

    /** Full experience: Lenis ↔ ScrollTrigger sync, scrubbed frame playback and story beats. */
    const setupLive = (): (() => void) => {
      void preloadFrames("live");

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const lenis = new Lenis({ lerp: 0.1, anchors: true });
      smoothScroll.set(lenis);
      const onLenisScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onLenisScroll);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const beats = Array.from(section.querySelectorAll<HTMLElement>("[data-beat]"));
      const contents = Array.from(section.querySelectorAll<HTMLElement>("[data-beat-content]"));
      const progress = { value: 0 };

      const ctx = gsap.context(() => {
        const scrollTrigger = {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: SCRUB,
        };

        // Scroll progress (smoothed by scrub) → frame index, read by the rAF loop.
        gsap.to(progress, { value: 1, ease: "none", scrollTrigger });

        const timeline = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger });

        storyBeats.forEach((beat, i) => {
          const beatEl = beats[i];
          const contentEl = contents[i];
          if (!beatEl || !contentEl) return;
          if (beat.start > 0) {
            timeline.fromTo(beatEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE }, beat.start);
            timeline.fromTo(contentEl, { y: 48 }, { y: 0, duration: FADE }, beat.start);
          }
          if (beat.end < 1) {
            timeline.to(beatEl, { autoAlpha: 0, duration: FADE }, beat.end - FADE);
            timeline.to(contentEl, { y: -48, duration: FADE }, beat.end - FADE);
          }
        });
      }, section);

      // The rAF loop reads the scrubbed progress on every frame and paints only when the index changes.
      syncProgress = () => {
        targetIndex = Math.round(progress.value * lastIndex);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      rafId = window.requestAnimationFrame(renderLoop);

      return () => {
        syncProgress = null;
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onPointerMove);
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
        smoothScroll.set(null);
        wrapper.style.transform = "";
      };
    };

    // ------------------------------------------------------------------ wiring
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    let teardown = (): void => {};
    const applyMode = () => {
      teardown();
      teardown = media.matches ? setupStatic() : setupLive();
    };

    resize();
    const observer = new ResizeObserver(() => resize());
    observer.observe(stage);

    applyMode();
    media.addEventListener("change", applyMode);

    return () => {
      cancelled = true;
      media.removeEventListener("change", applyMode);
      observer.disconnect();
      teardown();
    };
  }, [frameCount]);

  return (
    <section
      ref={sectionRef}
      aria-label="Product story"
      className="relative h-[650vh] bg-black motion-reduce:flex motion-reduce:h-auto motion-reduce:flex-col"
    >
      {/* Stage: the sticky full-viewport canvas layer */}
      <div
        ref={stageRef}
        className="sticky top-0 z-0 h-dvh overflow-hidden bg-black motion-reduce:relative motion-reduce:h-[70vh] motion-reduce:shrink-0"
      >
        {/* Parallax (JS) → breathing (CSS) → canvas */}
        <div ref={wrapperRef} className="absolute inset-0 will-change-transform">
          <div className="absolute inset-0 animate-breathe motion-reduce:animate-none">
            <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
          </div>
        </div>
        <div aria-hidden="true" className="vignette pointer-events-none absolute inset-0" />
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="spotlight pointer-events-none absolute inset-0 mix-blend-screen motion-reduce:hidden"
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

      {/* Beats overlay: stacked over the stage while sticky; flows below it when motion is reduced */}
      <div className="pointer-events-none sticky top-0 z-10 -mt-[100dvh] h-dvh motion-reduce:static motion-reduce:mt-0 motion-reduce:h-auto motion-reduce:px-5 motion-reduce:pt-10">
        {storyBeats.map(renderBeat)}
      </div>
    </section>
  );
}
