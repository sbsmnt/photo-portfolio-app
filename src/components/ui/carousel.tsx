"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A row of slides that you swipe, drag or step through.
 *
 *   <Carousel label="Featured projects">
 *     <CarouselContent>
 *       <CarouselItem>…</CarouselItem>
 *       <CarouselItem>…</CarouselItem>
 *     </CarouselContent>
 *     <CarouselPrevious />
 *     <CarouselNext />
 *     <CarouselDots />
 *   </Carousel>
 *
 * It scrolls natively with CSS scroll snap, so touch, trackpads and momentum feel right, and
 * adds mouse dragging on top. Give items a basis such as `basis-1/2` to show several at
 * once. The dots' marker slides to the current slide. `loop` wraps from the last slide to the
 * first, and `autoplay` advances on a timer that pauses on hover, on focus and while the
 * tab is hidden, and doesn't run with reduced motion.
 */

type CarouselState = {
  track: React.RefObject<HTMLDivElement | null>;
  index: number;
  count: number;
  setCount: (count: number) => void;
  canPrevious: boolean;
  canNext: boolean;
  scrollTo: (index: number) => void;
  previous: () => void;
  next: () => void;
  onTrackScroll: () => void;
  dragging: React.RefObject<boolean>;
};

const CarouselContext = React.createContext<CarouselState | null>(null);
const ItemIndexContext = React.createContext(0);

function useCarousel(part: string) {
  const state = React.useContext(CarouselContext);
  if (!state) throw new Error(`<${part}> must be inside <Carousel>.`);
  return state;
}

type CarouselProps = React.ComponentProps<"section"> & {
  /** Names the carousel for screen readers, e.g. "Featured projects". */
  label?: string;
  /** Wrap from the last slide to the first, and back. */
  loop?: boolean;
  /** Advance every this many milliseconds. */
  autoplay?: number;
  /** Runs when the current slide changes. */
  onIndexChange?: (index: number) => void;
};

function Carousel({
  label,
  loop = false,
  autoplay,
  onIndexChange,
  className,
  onKeyDown,
  children,
  ...props
}: CarouselProps) {
  const track = React.useRef<HTMLDivElement>(null);
  const dragging = React.useRef(false);
  const [index, setIndex] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const [edges, setEdges] = React.useState({ start: true, end: false });
  const [paused, setPaused] = React.useState(false);
  const reduced = useReducedMotion();
  const frame = React.useRef(0);

  const items = () =>
    Array.from(track.current?.querySelectorAll<HTMLElement>("[data-slot=carousel-item]") ?? []);

  const scrollTo = (target: number) => {
    const node = track.current;
    const list = items();
    if (!node || list.length === 0) return;
    const wrapped = loop
      ? (target + list.length) % list.length
      : Math.min(Math.max(target, 0), list.length - 1);
    const item = list[wrapped];
    if (!item) return;
    node.scrollTo({ left: item.offsetLeft, behavior: reduced ? "auto" : "smooth" });
  };

  // Work out the current slide and whether there's more to either side.
  const measure = React.useCallback(() => {
    const node = track.current;
    if (!node) return;
    const list = Array.from(node.querySelectorAll<HTMLElement>("[data-slot=carousel-item]"));
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    list.forEach((item, i) => {
      const gap = Math.abs(item.offsetLeft - node.scrollLeft);
      if (gap < distance) {
        distance = gap;
        nearest = i;
      }
    });
    const scrollable = node.scrollWidth > node.clientWidth + 2;
    const atEnd = !scrollable || node.scrollLeft + node.clientWidth >= node.scrollWidth - 2;
    // At the very end the last slide may not reach the left edge; count it as current.
    setIndex(scrollable && atEnd && list.length ? list.length - 1 : nearest);
    setEdges({ start: node.scrollLeft <= 2, end: atEnd });
  }, []);

  const onTrackScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(measure);
  };

  React.useEffect(() => {
    const node = track.current;
    if (!node) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [measure]);

  const lastReported = React.useRef(index);
  React.useEffect(() => {
    if (lastReported.current === index) return;
    lastReported.current = index;
    onIndexChange?.(index);
  }, [index, onIndexChange]);

  const canPrevious = loop ? count > 1 : !edges.start;
  const canNext = loop ? count > 1 : !edges.end;
  const next = () => (edges.end && loop ? scrollTo(0) : scrollTo(index + 1));
  const previous = () => (edges.start && loop ? scrollTo(count - 1) : scrollTo(index - 1));

  // Autoplay: always loops, and waits while someone is looking or the tab is hidden.
  const advance = React.useEffectEvent(() => {
    if (document.hidden) return;
    if (edges.end) scrollTo(0);
    else scrollTo(index + 1);
  });
  React.useEffect(() => {
    if (!autoplay || paused || reduced) return;
    const timer = window.setInterval(advance, autoplay);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, reduced]);

  const state: CarouselState = {
    track,
    index,
    count,
    setCount,
    canPrevious,
    canNext,
    scrollTo,
    previous,
    next,
    onTrackScroll,
    dragging,
  };

  return (
    <CarouselContext.Provider value={state}>
      <section
        data-slot="carousel"
        aria-roledescription="carousel"
        aria-label={label}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          // Let text fields keep their arrow keys.
          if ((event.target as HTMLElement).closest("input, textarea, [contenteditable]")) return;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            previous();
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            next();
          }
        }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        }}
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </section>
    </CarouselContext.Provider>
  );
}

function CarouselContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const { track, setCount, onTrackScroll, dragging } = useCarousel("CarouselContent");
  const slides = React.Children.toArray(children);
  const drag = React.useRef<{ x: number; left: number; moved: boolean } | null>(null);

  React.useEffect(() => setCount(slides.length), [slides.length, setCount]);

  const release = () => {
    const node = track.current;
    if (!node || !drag.current) return;
    node.style.scrollSnapType = "";
    node.style.scrollBehavior = "";
    node.style.cursor = "";
    dragging.current = false;
    drag.current = null;
  };

  return (
    <div
      ref={track}
      data-slot="carousel-content"
      onScroll={onTrackScroll}
      // Mouse dragging; touch and trackpads already scroll natively.
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        const node = track.current;
        if (!node) return;
        drag.current = { x: event.clientX, left: node.scrollLeft, moved: false };
      }}
      onPointerMove={(event) => {
        const node = track.current;
        const start = drag.current;
        if (!node || !start) return;
        // The button was let go outside the window: end the drag.
        if (event.buttons === 0) return release();
        const dx = event.clientX - start.x;
        if (!start.moved && Math.abs(dx) < 4) return;
        if (!start.moved) {
          start.moved = true;
          dragging.current = true;
          // Keep getting moves when the pointer leaves the track. Capture can fail if the
          // pointer has already gone; the drag still works while it's over the track.
          try {
            node.setPointerCapture(event.pointerId);
          } catch {}
          // Snap and smooth scrolling fight a drag; they come back on release and settle it.
          node.style.scrollSnapType = "none";
          node.style.scrollBehavior = "auto";
          node.style.cursor = "grabbing";
        }
        node.scrollLeft = start.left - dx;
      }}
      onPointerUp={release}
      onPointerCancel={release}
      // A drag shouldn't also click the slide it ended on.
      onClickCapture={(event) => {
        if (dragging.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      className={cn(
        "relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth select-none",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    >
      {slides.map((slide, index) => (
        <ItemIndexContext.Provider
          key={React.isValidElement(slide) && slide.key != null ? slide.key : index}
          value={index}
        >
          {slide}
        </ItemIndexContext.Provider>
      ))}
    </div>
  );
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { count } = useCarousel("CarouselItem");
  const index = React.useContext(ItemIndexContext);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a slide is a group, as the carousel pattern asks
    <div
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}`}
      className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
      {...props}
    />
  );
}

const stepButton = cn(
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border bg-surface text-surface-foreground shadow-sm outline-none",
  "[transition:transform_var(--duration-slow)_var(--ease-spring),opacity_var(--duration-base)_var(--ease-smooth),background-color_var(--duration-fast)]",
  "hover:bg-accent active:scale-90 active:[transition-duration:var(--duration-instant)] focus-visible:ring-2 focus-visible:ring-ring",
  "disabled:pointer-events-none disabled:opacity-0",
  "[&_svg]:size-4 [&_svg]:transition-transform [&_svg]:duration-(--duration-base)",
);

function CarouselPrevious({
  className,
  "aria-label": label = "Previous slide",
  ...props
}: React.ComponentProps<"button">) {
  const { previous, canPrevious } = useCarousel("CarouselPrevious");
  return (
    <button
      type="button"
      data-slot="carousel-previous"
      aria-label={label}
      disabled={!canPrevious}
      onClick={previous}
      className={cn(
        stepButton,
        "absolute top-1/2 left-2 -translate-y-1/2 hover:[&_svg]:-translate-x-0.5",
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m10 4-4 4 4 4" />
      </svg>
    </button>
  );
}

function CarouselNext({
  className,
  "aria-label": label = "Next slide",
  ...props
}: React.ComponentProps<"button">) {
  const { next, canNext } = useCarousel("CarouselNext");
  return (
    <button
      type="button"
      data-slot="carousel-next"
      aria-label={label}
      disabled={!canNext}
      onClick={next}
      className={cn(
        stepButton,
        "absolute top-1/2 right-2 -translate-y-1/2 hover:[&_svg]:translate-x-0.5",
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 4 4 4-4 4" />
      </svg>
    </button>
  );
}

/** One dot per slide; the marker slides to the current one. */
function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const { index, count, scrollTo } = useCarousel("CarouselDots");
  const group = React.useId();
  return (
    <div
      data-slot="carousel-dots"
      className={cn("flex items-center justify-center gap-1.5 pt-3", className)}
      {...props}
    >
      <LayoutGroup id={group}>
        {Array.from({ length: count }, (_, dot) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: one dot per slide position
            key={dot}
            type="button"
            aria-label={`Go to slide ${dot + 1}`}
            aria-current={dot === index || undefined}
            onClick={() => scrollTo(dot)}
            className={cn(
              "relative h-2 cursor-pointer rounded-full bg-foreground/15 outline-none transition-[width,background-color] duration-(--duration-base) ease-(--ease-smooth) hover:bg-foreground/30 focus-visible:ring-2 focus-visible:ring-ring",
              dot === index ? "w-6" : "w-2",
            )}
          >
            {dot === index && (
              <motion.span
                layoutId="carousel-dot"
                transition={spring.snappy}
                className="absolute inset-0 rounded-full bg-primary"
              />
            )}
          </button>
        ))}
      </LayoutGroup>
    </div>
  );
}

export {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselProps,
};
