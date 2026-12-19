"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A short label shown on hover or keyboard focus.
 *
 *   <Tooltip>
 *     <TooltipTrigger asChild><Button size="icon" aria-label="Bold"><Bold /></Button></TooltipTrigger>
 *     <TooltipContent shortcut="⌘B">Bold</TooltipContent>
 *   </Tooltip>
 *
 * It springs out from its trigger. Inside one <TooltipProvider>, moving from one trigger to
 * the next skips the delay and the entrance, so a toolbar's labels swap in place. Without a
 * provider, each tooltip makes its own.
 */

const TooltipGroupContext = React.createContext(false);

type TooltipProviderProps = React.ComponentProps<typeof TooltipPrimitive.Provider>;

function TooltipProvider({
  delayDuration = 400,
  skipDelayDuration = 300,
  ...props
}: TooltipProviderProps) {
  return (
    <TooltipGroupContext.Provider value={true}>
      <TooltipPrimitive.Provider
        delayDuration={delayDuration}
        skipDelayDuration={skipDelayDuration}
        {...props}
      />
    </TooltipGroupContext.Provider>
  );
}

const TooltipOpenContext = React.createContext(false);

type TooltipProps = React.ComponentProps<typeof TooltipPrimitive.Root>;

function Tooltip({ open: openProp, defaultOpen = false, onOpenChange, ...props }: TooltipProps) {
  const inGroup = React.useContext(TooltipGroupContext);
  // Track the open state here too, so the content can play its exit animation.
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const root = (
    <TooltipOpenContext.Provider value={open}>
      <TooltipPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (openProp === undefined) setUncontrolledOpen(next);
          onOpenChange?.(next);
        }}
        {...props}
      />
    </TooltipOpenContext.Provider>
  );
  return inGroup ? root : <TooltipProvider>{root}</TooltipProvider>;
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

const enterOffset = {
  top: { y: 4 },
  bottom: { y: -4 },
  left: { x: 4 },
  right: { x: -4 },
} as const;

type TooltipPanelProps = React.ComponentProps<typeof motion.div> & {
  side: keyof typeof enterOffset;
  "data-state"?: string;
};

/**
 * Radix marks the content "instant-open" when the group skipped the delay, i.e. another
 * tooltip was just showing. Then it only fades in, so labels swap in place.
 */
function TooltipPanel({ side, "data-state": state, ...props }: TooltipPanelProps) {
  const instant = state === "instant-open";
  return (
    <motion.div
      data-state={state}
      initial={instant ? { opacity: 0 } : { opacity: 0, scale: 0.9, ...enterOffset[side] }}
      animate={{
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
        transition: instant ? { duration: duration.instant } : spring.snappy,
      }}
      exit={{
        opacity: 0,
        scale: 0.96,
        transition: { duration: duration.fast, ease: ease.smooth },
      }}
      {...props}
    />
  );
}

type TooltipContentProps = React.ComponentProps<typeof TooltipPrimitive.Content> & {
  /** A keyboard shortcut shown after the label, e.g. "⌘K". */
  shortcut?: string;
  /** Show the small arrow pointing at the trigger. */
  arrow?: boolean;
  /** Props for the portal, e.g. a `container` to render into. Rarely needed. */
  portalProps?: React.ComponentProps<typeof TooltipPrimitive.Portal>;
};

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  collisionPadding = 8,
  shortcut,
  arrow = true,
  portalProps,
  children,
  ...props
}: TooltipContentProps) {
  const open = React.useContext(TooltipOpenContext);

  return (
    <AnimatePresence>
      {open && (
        <TooltipPrimitive.Portal forceMount {...portalProps}>
          <TooltipPrimitive.Content
            forceMount
            asChild
            side={side}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            {...props}
          >
            <TooltipPanel
              data-slot="tooltip-content"
              side={side}
              className={cn(
                "relative z-50 flex w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-balance text-background shadow-md",
                className,
              )}
            >
              {children}
              {shortcut && (
                <kbd className="-mr-1 rounded-sm bg-background/15 px-1 py-px font-sans text-[0.6875rem] text-background/75">
                  {shortcut}
                </kbd>
              )}
              {arrow && (
                <TooltipPrimitive.Arrow width={10} height={5} className="fill-foreground" />
              )}
            </TooltipPanel>
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

export {
  Tooltip,
  TooltipContent,
  type TooltipContentProps,
  type TooltipProps,
  TooltipProvider,
  type TooltipProviderProps,
  TooltipTrigger,
};
