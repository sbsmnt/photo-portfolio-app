"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Text that animates in: rising word by word, typing itself out, or scrambling into place.
 *
 *   <TextEffect as="h1" effect="rise">Components that feel alive.</TextEffect>
 *   <TextEffect effect="type" speed={40}>Deploying to production…</TextEffect>
 *   <TextEffect effect="scramble" trigger="mount">ACCESS GRANTED</TextEffect>
 *
 * - rise: each word (or letter, with `by="letter"`) fades up out of a blur, one after another.
 * - type: the text types itself out behind a blinking caret, at `speed` characters a second.
 * - scramble: every character flickers through random ones, then settles, left to right.
 *
 * It plays once, when it first scrolls into view, or on mount with `trigger="mount"`; change
 * its `key` to play it again. The finished text holds its space from the start, so nothing
 * around it moves. Screen readers get the plain text straight away. With reduced motion the
 * text just fades in.
 */

type TextEffectProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** The text. Only a string, so it can be split up. */
  children: string;
  effect?: "rise" | "type" | "scramble";
  /** For rise: animate each word or each letter. Default "word". */
  by?: "word" | "letter";
  /** The element to render. Default "p". */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "blockquote";
  /** "view" plays when it scrolls into view, "mount" at once. Default "view". */
  trigger?: "view" | "mount";
  /** Seconds before it starts. */
  delay?: number;
  /** Characters a second for type and scramble. Default 30. */
  speed?: number;
  /** Runs once the text has finished animating. */
  onComplete?: () => void;
};

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=?";

/** Starts once the element is on screen, or at once where that can't be told. */
function useStart(ref: React.RefObject<Element | null>, trigger: "view" | "mount", delay: number) {
  const [started, setStarted] = React.useState(false);
  React.useEffect(() => {
    const element = ref.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(() => setStarted(true), delay * 1000);
    };
    if (trigger === "mount" || !element || typeof IntersectionObserver === "undefined") {
      start();
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          observer.disconnect();
          start();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [ref, trigger, delay]);
  return started;
}

/** A count from 0 to `total` at `speed` a second, once started. */
function useTicker(started: boolean, total: number, speed: number, onDone?: () => void) {
  const [count, setCount] = React.useState(0);
  const done = React.useRef(onDone);
  done.current = onDone;
  React.useEffect(() => {
    if (!started) return;
    let frame = 0;
    const begin = performance.now();
    const step = (now: number) => {
      const next = Math.min(total, Math.floor(((now - begin) / 1000) * speed));
      setCount(next);
      if (next < total) frame = requestAnimationFrame(step);
      else done.current?.();
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [started, total, speed]);
  return count;
}

function Rise({
  text,
  by,
  started,
  reduced,
  onComplete,
}: {
  text: string;
  by: "word" | "letter";
  started: boolean;
  reduced: boolean;
  onComplete?: () => void;
}) {
  const words = text.split(/(\s+)/);
  let index = 0;
  const step = by === "word" ? 0.06 : 0.025;
  const pieces = words.map((word, at) => {
    if (/^\s+$/.test(word)) return word;
    // Letters stay inside their word, so a word never breaks across lines.
    const parts = by === "letter" ? [...word] : [word];
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: the text is fixed while it plays
      <span key={at} className="inline-block whitespace-nowrap">
        {parts.map((part, partAt) => {
          const order = index++;
          return (
            <motion.span
              // biome-ignore lint/suspicious/noArrayIndexKey: as above
              key={partAt}
              className="inline-block will-change-transform"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.4em", filter: "blur(6px)" }}
              animate={
                started
                  ? reduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, filter: "blur(0px)" }
                  : undefined
              }
              transition={{
                duration: reduced ? 0.3 : 0.5,
                ease: [0.22, 1, 0.36, 1],
                delay: reduced ? 0 : order * step,
              }}
            >
              {part}
            </motion.span>
          );
        })}
      </span>
    );
  });
  const total = index;
  // Tell the caller once the last piece lands.
  React.useEffect(() => {
    if (!started || !onComplete) return;
    const timer = setTimeout(onComplete, ((reduced ? 0 : (total - 1) * step) + 0.5) * 1000);
    return () => clearTimeout(timer);
  }, [started, onComplete, total, step, reduced]);
  return <>{pieces}</>;
}

function Type({
  text,
  started,
  speed,
  onComplete,
}: {
  text: string;
  started: boolean;
  speed: number;
  onComplete?: () => void;
}) {
  const chars = [...text];
  const count = useTicker(started, chars.length, speed, onComplete);
  const typing = count < chars.length;
  return (
    <>
      {chars.slice(0, count).join("")}
      <motion.span
        aria-hidden="true"
        data-slot="text-effect-caret"
        className="-mr-[0.1em] ml-px inline-block h-[1.05em] w-[0.08em] translate-y-[0.15em] bg-current"
        // Solid while typing; once it's done, it blinks on and off.
        animate={typing ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }}
        transition={
          typing
            ? { duration: 0 }
            : { duration: 1, times: [0, 0.5, 0.5, 1], repeat: Number.POSITIVE_INFINITY }
        }
      />
      {/* The rest, invisible, so the text holds its finished shape. */}
      <span className="invisible">{chars.slice(count).join("")}</span>
    </>
  );
}

function Scramble({
  text,
  started,
  speed,
  onComplete,
}: {
  text: string;
  started: boolean;
  speed: number;
  onComplete?: () => void;
}) {
  const chars = [...text];
  const settled = useTicker(started, chars.length, speed, onComplete);
  // Re-roll the unsettled characters on each frame the count is drawn.
  const random = () => glyphs[Math.floor(Math.random() * glyphs.length)];
  return (
    <>
      {chars.map((char, at) => {
        if (at < settled || /\s/.test(char)) return char;
        return started ? random() : char;
      })}
    </>
  );
}

function TextEffect({
  children,
  effect = "rise",
  by = "word",
  as = "p",
  trigger = "view",
  delay = 0,
  speed = 30,
  onComplete,
  className,
  ...props
}: TextEffectProps) {
  const reduced = Boolean(useReducedMotionConfig());
  const ref = React.useRef<HTMLElement>(null);
  const started = useStart(ref, trigger, delay);
  const Tag = as as React.ElementType;
  // Reduced motion turns every effect into a fade.
  const shown = reduced ? "rise" : effect;

  return (
    <Tag ref={ref} data-slot="text-effect" data-effect={effect} className={className} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className={cn(shown === "scramble" && !started && "invisible")}>
        {shown === "rise" && (
          <Rise
            text={children}
            by={by}
            started={started}
            reduced={reduced}
            onComplete={onComplete}
          />
        )}
        {shown === "type" && (
          <Type text={children} started={started} speed={speed} onComplete={onComplete} />
        )}
        {shown === "scramble" && (
          <Scramble text={children} started={started} speed={speed} onComplete={onComplete} />
        )}
      </span>
    </Tag>
  );
}

export type { TextEffectProps };
export { TextEffect };
