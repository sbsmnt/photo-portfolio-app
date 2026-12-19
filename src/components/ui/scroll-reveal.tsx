"use client";

import {
  motion,
  type TargetAndTransition,
  type Transition,
  useReducedMotionConfig,
} from "motion/react";
import * as React from "react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Brings its content in as you scroll to it.
 *
 *   <ScrollReveal>
 *     <h2>Made for small teams</h2>
 *   </ScrollReveal>
 *
 * Put several in a group, and those that come into view together follow one another:
 *
 *   <ScrollRevealGroup>
 *     {cards.map((card) => <ScrollReveal key={card.id} effect="zoom">…</ScrollReveal>)}
 *   </ScrollRevealGroup>
 *
 * The content holds its space from the start, so nothing around it moves. It plays once;
 * change its `key` to play it again. With reduced motion it only fades. The content is always
 * there for screen readers, on paper and without JavaScript.
 *
 * For text that comes in word by word, use TextEffect.
 */

type ScrollRevealEffect =
  | "rise"
  | "drop"
  | "left"
  | "right"
  | "zoom"
  | "shrink"
  | "pop"
  | "tilt"
  | "flip"
  | "turn"
  | "unfold"
  | "wipe"
  | "curtain"
  | "iris"
  | "blur"
  | "fade";

type Look = {
  /** How it looks before it's reached. */
  from: TargetAndTransition;
  /** The cut-out it's uncovered through, from closed to open. */
  uncover?: [string, string];
  /** The edge or corner it moves around. */
  origin?: string;
  spring?: Transition;
};

// These wait unseen rather than cut away, since a browser never counts something that's cut
// away as in view. Both ends are written the same way, so that they move smoothly.
const whole = "inset(0% 0% 0% 0%)";

const looks: Record<ScrollRevealEffect, Look> = {
  rise: { from: { opacity: 0, y: 28 } },
  drop: { from: { opacity: 0, y: -28 } },
  left: { from: { opacity: 0, x: -28 } },
  right: { from: { opacity: 0, x: 28 } },
  zoom: { from: { opacity: 0, scale: 0.9 } },
  shrink: { from: { opacity: 0, scale: 1.12 } },
  pop: { from: { opacity: 0, scale: 0.5 }, spring: spring.bouncy },
  tilt: { from: { opacity: 0, y: 28, rotate: -6 }, origin: "0% 100%" },
  flip: { from: { opacity: 0, rotateX: -70, transformPerspective: 800 }, origin: "50% 0%" },
  turn: { from: { opacity: 0, rotateY: 70, transformPerspective: 800 }, origin: "0% 50%" },
  unfold: { from: { opacity: 0, scaleY: 0.3 }, origin: "50% 0%" },
  wipe: { from: { opacity: 0 }, uncover: ["inset(0% 100% 0% 0%)", whole] },
  curtain: { from: { opacity: 0 }, uncover: ["inset(0% 50% 0% 50%)", whole] },
  iris: {
    from: { opacity: 0 },
    uncover: ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"],
  },
  blur: { from: { opacity: 0, filter: "blur(12px)" } },
  fade: { from: { opacity: 0 } },
};

/** In its place, with nothing left over that could trap a fixed or layered child. */
const inPlace: TargetAndTransition = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  scaleY: 1,
  rotate: 0,
  rotateX: 0,
  rotateY: 0,
  transitionEnd: { transformPerspective: 0, filter: "none", clipPath: "none" },
};

type Reveal = (wait: number) => void;

/** Takes what has come into view, and reveals it in turn with the rest of its group. */
const GroupContext = React.createContext<((element: Element, reveal: Reveal) => void) | null>(null);

type ScrollRevealGroupProps = {
  children: React.ReactNode;
  /** Seconds between one and the next. Default 0.08. */
  stagger?: number;
};

/** Adds no element of its own, so it fits inside a grid or a list. */
function ScrollRevealGroup({ children, stagger = 0.08 }: ScrollRevealGroupProps) {
  const waiting = React.useRef<{ element: Element; reveal: Reveal }[]>([]);
  const join = React.useCallback(
    (element: Element, reveal: Reveal) => {
      waiting.current.push({ element, reveal });
      if (waiting.current.length > 1) return;
      // Browsers report what came into view in any order, so wait for all of it, then go down
      // the page.
      requestAnimationFrame(() => {
        const together = waiting.current.sort((a, b) =>
          a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        );
        waiting.current = [];
        together.forEach((each, place) => {
          each.reveal(place * stagger);
        });
      });
    },
    [stagger],
  );
  return <GroupContext.Provider value={join}>{children}</GroupContext.Provider>;
}

const elements = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  li: motion.li,
  figure: motion.figure,
  span: motion.span,
} as const;

type ScrollRevealProps = Omit<
  React.ComponentProps<typeof motion.div>,
  "initial" | "animate" | "transition" | "ref"
> & {
  /**
   * - Moving: "rise" and "drop" go up and down into place, "left" and "right" come from that
   *   side, "tilt" rises and straightens.
   * - Changing size: "zoom" grows a little, "shrink" settles from larger, "pop" bounces.
   * - In depth: "flip" swings down from its top edge, "turn" opens like a door, "unfold"
   *   stretches down.
   * - Uncovering: "wipe" goes from left to right, "curtain" opens from the middle, "iris" is a
   *   growing circle.
   * - Softly: "blur" comes into focus, "fade" only fades.
   *
   * Default "rise".
   */
  effect?: ScrollRevealEffect;
  /** The element to render. Default "div". */
  as?: keyof typeof elements;
  /** Seconds to wait once it's in view. */
  delay?: number;
  /** How much of it has to be in view, from 0 to 1. Default 0.25. */
  amount?: number;
  /** Runs as it starts to come in. */
  onReveal?: () => void;
};

function ScrollReveal({
  effect = "rise",
  as = "div",
  delay = 0,
  amount = 0.25,
  onReveal,
  className,
  style,
  ...props
}: ScrollRevealProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLDivElement>(null);
  const joinGroup = React.useContext(GroupContext);
  // Null until it's been reached, then how long to wait.
  const [wait, setWait] = React.useState<number | null>(null);
  const latest = React.useRef({ onReveal, joinGroup });
  React.useEffect(() => {
    latest.current = { onReveal, joinGroup };
  });

  React.useEffect(() => {
    const element = ref.current;
    const start = (seconds: number) => {
      setWait(seconds);
      latest.current.onReveal?.();
    };
    const reveal = () => {
      if (element && latest.current.joinGroup) latest.current.joinGroup(element, start);
      else start(0);
    };
    if (!element || typeof IntersectionObserver === "undefined") {
      reveal();
      return;
    }
    // Something much taller than the screen never has a quarter of itself in view, so there
    // it's that much of the screen instead.
    const tall = window.innerHeight / Math.max(1, element.offsetHeight);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        // Also when it's already been scrolled past, as after going back to a page.
        if (entry?.isIntersecting || (entry && entry.boundingClientRect.bottom < 0)) {
          observer.disconnect();
          reveal();
        }
      },
      { threshold: Math.min(1, amount, amount * tall) },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [amount]);

  const Element = elements[as] as typeof motion.div;
  const { from, uncover, origin, spring: move = spring.smooth } = looks[reduced ? "fade" : effect];
  const after = delay + (wait ?? 0);
  const soft = { duration: duration.slow * 1.5, ease: ease.smooth, delay: after };
  return (
    <Element
      ref={ref}
      data-slot="scroll-reveal"
      data-revealed={wait !== null || undefined}
      initial={from}
      animate={
        wait === null
          ? from
          : {
              ...inPlace,
              ...(from.filter ? { filter: "blur(0px)" } : {}),
              ...(uncover ? { clipPath: uncover } : {}),
            }
      }
      transition={{
        ...move,
        delay: after,
        opacity: uncover ? { duration: 0, delay: after } : soft,
        filter: soft,
        clipPath: { ...soft, duration: duration.slow * 2.5 },
      }}
      style={{ transformOrigin: origin, ...style }}
      className={cn(
        "print:transform-none! print:opacity-100! print:filter-none! print:[clip-path:none]!",
        "[@media(scripting:none)]:transform-none! [@media(scripting:none)]:opacity-100! [@media(scripting:none)]:filter-none! [@media(scripting:none)]:[clip-path:none]!",
        className,
      )}
      {...props}
    />
  );
}

export {
  ScrollReveal,
  type ScrollRevealEffect,
  ScrollRevealGroup,
  type ScrollRevealGroupProps,
  type ScrollRevealProps,
};
