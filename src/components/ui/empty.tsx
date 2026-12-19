"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion, type Variants } from "motion/react";
import type * as React from "react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * What to show when there's nothing there yet: no projects, no search results, an empty inbox.
 *
 *   <Empty>
 *     <EmptyHeader>
 *       <EmptyMedia variant="icon"><FolderOpen /></EmptyMedia>
 *       <EmptyTitle>No projects yet</EmptyTitle>
 *       <EmptyDescription>Create one to get started.</EmptyDescription>
 *     </EmptyHeader>
 *     <EmptyContent><Button>New project</Button></EmptyContent>
 *   </Empty>
 *
 * As it appears, the icon pops in and the text and actions rise in one after another, so the
 * change from a full view to an empty one doesn't feel abrupt. With `float`, the icon drifts
 * gently while it's on screen. Reduced motion keeps everything still.
 */

const parent: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.smooth } },
};

const pop: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  shown: { opacity: 1, scale: 1, transition: spring.bouncy },
};

function Empty({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof motion.div>,
  "initial" | "animate" | "variants" | "children"
> & {
  children?: React.ReactNode;
}) {
  return (
    <motion.div
      data-slot="empty"
      initial="hidden"
      animate="shown"
      variants={parent}
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-xl border-dashed p-6 text-center text-balance md:p-12",
        className,
      )}
      {...props}
    />
  );
}

function EmptyHeader({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <motion.div
      data-slot="empty-header"
      variants={parent}
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
    >
      {children}
    </motion.div>
  );
}

const mediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-12 rounded-xl bg-muted text-foreground shadow-xs ring-1 ring-border [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function EmptyMedia({
  className,
  variant = "default",
  float = false,
  children,
}: VariantProps<typeof mediaVariants> & {
  className?: string;
  /** Let the icon drift up and down gently while it's shown. */
  float?: boolean;
  children?: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      data-slot="empty-media"
      data-variant={variant}
      variants={pop}
      className={cn(mediaVariants({ variant }), className)}
    >
      {float && !reduced ? (
        <motion.span
          className="flex"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 3.2, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY }}
        >
          {children}
        </motion.span>
      ) : (
        children
      )}
    </motion.div>
  );
}

function EmptyTitle({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <motion.div
      data-slot="empty-title"
      variants={rise}
      className={cn("text-lg font-semibold tracking-tight", className)}
    >
      {children}
    </motion.div>
  );
}

function EmptyDescription({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.div
      data-slot="empty-description"
      variants={rise}
      className={cn(
        "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

/** Actions or extra content under the text, like a button or a search field. */
function EmptyContent({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <motion.div
      data-slot="empty-content"
      variants={rise}
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle };
