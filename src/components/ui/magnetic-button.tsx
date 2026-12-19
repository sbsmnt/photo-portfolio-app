"use client";

import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
} from "motion/react";
import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * A button that leans towards the pointer as it comes near, and springs back when it leaves.
 *
 *   <MagneticButton size="lg" onClick={start}>Get started</MagneticButton>
 *
 * It takes everything Button does, and its label moves a little further than the button, for
 * some depth. To do the same to a link, an icon or anything else, wrap it in <Magnetic>:
 *
 *   <Magnetic range={60}>
 *     <a href="/about">About</a>
 *   </Magnetic>
 *
 * The space it takes up never moves. On touch screens and with reduced motion it stays still.
 * Keep it for one or two things on a page, such as the main call to action.
 */

type Pull = { x: MotionValue<number>; y: MotionValue<number> };

/** How far the pointer pulls on the element, in pixels. */
function usePull(
  ref: React.RefObject<HTMLElement | null>,
  { strength, range, disabled }: { strength: number; range: number; disabled: boolean },
): Pull {
  const still = Boolean(useReducedMotionConfig()) || disabled;
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  React.useEffect(() => {
    if (still) return;
    const release = () => {
      x.set(0);
      y.set(0);
    };
    const move = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box || event.pointerType === "touch") return;
      const { clientX, clientY } = event;
      const gap = Math.hypot(
        Math.max(box.left - clientX, 0, clientX - box.right),
        Math.max(box.top - clientY, 0, clientY - box.bottom),
      );
      // Full strength over it, fading to nothing at the edge of its range, so it never jumps.
      const pull = gap === 0 ? strength : strength * Math.max(0, 1 - gap / Math.max(1, range));
      x.set((clientX - (box.left + box.right) / 2) * pull);
      y.set((clientY - (box.top + box.bottom) / 2) * pull);
    };
    const page = document.documentElement;
    window.addEventListener("pointermove", move, { passive: true });
    page.addEventListener("pointerleave", release);
    return () => {
      window.removeEventListener("pointermove", move);
      page.removeEventListener("pointerleave", release);
      release();
    };
  }, [still, strength, range, ref, x, y]);

  const feel = { stiffness: 220, damping: 14, mass: 0.4 };
  return { x: useSpring(x, feel), y: useSpring(y, feel) };
}

type MagneticOptions = {
  /** How far it follows the pointer: 0 not at all, 1 all the way. Default 0.3. */
  strength?: number;
  /** How near the pointer has to come, in pixels. Default 40. */
  range?: number;
};

type MagneticProps = Omit<React.ComponentProps<"span">, "ref"> &
  MagneticOptions & {
    /** Keeps it still. */
    disabled?: boolean;
  };

function Magnetic({
  strength = 0.3,
  range = 40,
  disabled = false,
  className,
  children,
  ...props
}: MagneticProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const { x, y } = usePull(ref, { strength, range, disabled });
  return (
    // This one stays put to measure from. The one inside it moves.
    <span ref={ref} data-slot="magnetic" className={cn("inline-flex", className)} {...props}>
      <motion.span style={{ x, y }} className="inline-flex flex-1">
        {children}
      </motion.span>
    </span>
  );
}

type MagneticButtonProps = Omit<ButtonProps, "asChild"> &
  MagneticOptions & {
    /** Classes for the space around the button, such as "w-full". */
    wrapperClassName?: string;
  };

function MagneticButton({
  strength = 0.3,
  range = 40,
  wrapperClassName,
  className,
  children,
  disabled,
  ...props
}: MagneticButtonProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const { x, y } = usePull(ref, { strength, range, disabled: Boolean(disabled) });
  const labelX = useTransform(x, (value) => value * 0.25);
  const labelY = useTransform(y, (value) => value * 0.25);
  return (
    <span ref={ref} data-slot="magnetic" className={cn("inline-flex", wrapperClassName)}>
      <motion.span style={{ x, y }} className="inline-flex flex-1">
        <Button disabled={disabled} className={cn("flex-1", className)} {...props}>
          <motion.span
            style={{ x: labelX, y: labelY }}
            className="inline-flex items-center gap-[inherit]"
          >
            {children}
          </motion.span>
        </Button>
      </motion.span>
    </span>
  );
}

export { Magnetic, MagneticButton, type MagneticButtonProps, type MagneticProps };
