"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  AnimatePresence,
  animate,
  motion,
  type PanInfo,
  useReducedMotionConfig,
} from "motion/react";
import * as React from "react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A grid of thumbnails that open into a full-screen viewer.
 *
 *   <Lightbox
 *     label="Studio photos"
 *     images={[{ src: "/desk.jpg", alt: "A tidy desk", caption: "Morning light" }]}
 *     className="grid grid-cols-3 gap-2"
 *   />
 *
 * A picked thumbnail grows into place over a dimmed page, and shrinks back into the grid when
 * the viewer closes, from whichever photo you're on. Inside, swipe or drag sideways, use the
 * arrow buttons or the arrow keys to move between photos, and drag down, press Escape or the
 * close button to leave. Focus goes back to the thumbnail you were on. With reduced motion
 * the viewer fades instead.
 *
 * For a layout of your own, pass a function instead of relying on the grid. It's given the props
 * for each photo's button:
 *
 *   <Lightbox label="Studio photos" images={images}>
 *     {(thumb) => <button {...thumb(0)}><img src="/desk.jpg" alt="A tidy desk" /></button>}
 *   </Lightbox>
 */

type LightboxImage = {
  src: string;
  /** Describes the photo, for the thumbnail button and the viewer. */
  alt: string;
  /** A smaller file for the grid. Defaults to `src`. */
  thumbnail?: string;
  /** Shown under the photo in the viewer. */
  caption?: React.ReactNode;
};

/** What a photo's button needs to open the viewer. */
type LightboxThumbProps = {
  ref: (node: HTMLButtonElement | null) => void;
  type: "button";
  "aria-haspopup": "dialog";
  onClick: () => void;
  /** Set while its photo is in the viewer. Hide the picture then, as it has left the page. */
  "data-viewing": true | undefined;
};

type LightboxProps = {
  images: LightboxImage[];
  /** Names the gallery for screen readers, and the viewer. */
  label: string;
  /** Classes for the grid, such as "grid grid-cols-3 gap-2". */
  className?: string;
  /** Classes for each thumbnail, such as an aspect ratio. Default "aspect-square". */
  thumbnailClassName?: string;
  /** Draws the thumbnails in place of the grid. */
  children?: (thumb: (index: number) => LightboxThumbProps) => React.ReactNode;
};

const swipe = { distance: 80, velocity: 500 };

function Lightbox({ images, label, className, thumbnailClassName, children }: LightboxProps) {
  const reduced = Boolean(useReducedMotionConfig());
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(0);
  const closing = React.useRef(false);
  const opening = React.useRef(false);
  const thumbs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const frame = React.useRef<HTMLDivElement>(null);
  const backdrop = React.useRef<HTMLDivElement>(null);
  const chrome = React.useRef<HTMLDivElement>(null);
  const last = images.length - 1;
  const current = images[index];

  /** The move that puts the viewer's photo over a thumbnail, if that thumbnail is on screen. */
  const offsetTo = (thumb: HTMLElement | null | undefined) => {
    const photo = frame.current?.querySelector("img[data-current]");
    if (!thumb || !photo) return null;
    const from = thumb.getBoundingClientRect();
    const to = photo.getBoundingClientRect();
    const onScreen = from.bottom > 0 && from.top < window.innerHeight && from.width > 0;
    if (!onScreen || to.width === 0 || to.height === 0) return null;
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: Math.max(from.width / to.width, from.height / to.height),
    };
  };

  const show = (at: number) => {
    closing.current = false;
    opening.current = true;
    setDirection(0);
    setIndex(at);
    setOpen(true);
  };

  // Grows the photo out of its thumbnail once it has a size.
  const zoomIn = () => {
    if (!opening.current || !frame.current) return;
    const offset = reduced ? null : offsetTo(thumbs.current[index]);
    if (offset === null && frame.current.querySelector("img[data-current]")?.clientWidth === 0) {
      return; // Not laid out yet; the photo's load will call again.
    }
    opening.current = false;
    frame.current.style.opacity = "1";
    if (offset) {
      animate(
        frame.current,
        { x: [offset.x, 0], y: [offset.y, 0], scale: [offset.scale, 1] },
        spring.smooth,
      );
    } else {
      animate(frame.current, { opacity: [0, 1] }, { duration: duration.base, ease: ease.smooth });
    }
  };

  // A photo that's already loaded (it was the thumbnail) can grow before the first paint.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per opening
  React.useLayoutEffect(() => {
    if (open) zoomIn();
  }, [open]);

  const close = async () => {
    if (closing.current || !frame.current) return;
    closing.current = true;
    const offset = reduced ? null : offsetTo(thumbs.current[index]);
    const fadeOut = { duration: duration.base, ease: ease.smooth };
    await Promise.all([
      offset
        ? animate(frame.current, offset, spring.smooth)
        : animate(frame.current, { opacity: 0, scale: reduced ? 1 : 0.94 }, fadeOut),
      backdrop.current && animate(backdrop.current, { opacity: 0 }, fadeOut),
      chrome.current && animate(chrome.current, { opacity: 0 }, { duration: duration.fast }),
    ]);
    setOpen(false);
  };

  const go = (step: number) => {
    const next = index + step;
    if (next < 0 || next > last) return;
    setDirection(step);
    setIndex(next);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (Math.abs(offset.x) > Math.abs(offset.y)) {
      if (offset.x < -swipe.distance || velocity.x < -swipe.velocity) go(1);
      else if (offset.x > swipe.distance || velocity.x > swipe.velocity) go(-1);
    } else if (offset.y > swipe.distance * 1.5 || velocity.y > swipe.velocity) {
      close();
    }
  };

  const thumb = (at: number): LightboxThumbProps => ({
    ref: (node) => {
      thumbs.current[at] = node;
    },
    type: "button",
    "aria-haspopup": "dialog",
    onClick: () => show(at),
    "data-viewing": (open && at === index) || undefined,
  });

  return (
    <>
      {children ? (
        children(thumb)
      ) : (
        <ul
          aria-label={label}
          data-slot="lightbox"
          className={cn("grid grid-cols-3 gap-2", className)}
        >
          {images.map((image, at) => (
            <li key={image.src}>
              <button
                {...thumb(at)}
                className={cn(
                  "group block w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-none",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  "aspect-square",
                  thumbnailClassName,
                )}
              >
                {/* biome-ignore lint/performance/noImgElement: framework-agnostic; pass optimised URLs as thumbnail and src */}
                <img
                  src={image.thumbnail ?? image.src}
                  alt={image.alt}
                  draggable={false}
                  className={cn(
                    "size-full object-cover transition-transform duration-(--duration-slow) ease-(--ease-smooth) group-hover:scale-[1.04]",
                    // The photo is in the viewer while it's open.
                    open && at === index && "invisible",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <DialogPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        {open && current && (
          <DialogPrimitive.Portal>
            <motion.div
              ref={backdrop}
              aria-hidden="true"
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: duration.base, ease: ease.smooth }}
            />
            <DialogPrimitive.Content
              aria-describedby={undefined}
              data-slot="lightbox-viewer"
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") go(1);
                if (event.key === "ArrowLeft") go(-1);
              }}
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                chrome.current?.querySelector<HTMLElement>("[data-close]")?.focus();
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                const thumb = thumbs.current[index];
                setTimeout(() => thumb?.focus({ preventScroll: true }));
              }}
              className="fixed inset-0 z-50 flex flex-col text-white outline-none"
            >
              <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
              <motion.div
                ref={chrome}
                className="flex items-center justify-between gap-4 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: duration.base, ease: ease.smooth, delay: 0.05 }}
              >
                <p className="text-sm tabular-nums text-white/80">
                  <span aria-hidden="true">
                    {index + 1} / {images.length}
                  </span>
                  <span className="sr-only" aria-live="polite">
                    Photo {index + 1} of {images.length}
                  </span>
                </p>
                <DialogPrimitive.Close
                  data-close=""
                  aria-label="Close"
                  className="grid size-10 cursor-pointer place-items-center rounded-full bg-white/10 outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Icon d="M18 6 6 18M6 6l12 12" />
                </DialogPrimitive.Close>
              </motion.div>

              <div className="relative min-h-0 flex-1">
                <div
                  ref={frame}
                  // Hidden until the photo knows where to grow from.
                  style={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center px-4 sm:px-20"
                >
                  <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    {/* biome-ignore lint/performance/noImgElement: framework-agnostic, and the viewer animates it directly */}
                    <motion.img
                      key={current.src}
                      data-current=""
                      src={current.src}
                      alt={current.alt}
                      draggable={false}
                      onLoad={zoomIn}
                      onError={() => {
                        // Show the broken photo's alt text rather than nothing.
                        opening.current = false;
                        if (frame.current) frame.current.style.opacity = "1";
                      }}
                      custom={direction}
                      variants={{
                        enter: (dir: number) => ({ opacity: 0, x: reduced ? 0 : `${dir * 18}%` }),
                        center: { opacity: 1, x: 0 },
                        exit: (dir: number) => ({ opacity: 0, x: reduced ? 0 : `${dir * -18}%` }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ x: spring.smooth, opacity: { duration: duration.base } }}
                      drag={!reduced}
                      dragSnapToOrigin
                      dragElastic={0.6}
                      onDragEnd={onDragEnd}
                      className="max-h-full max-w-full cursor-grab touch-none rounded-md object-contain shadow-2xl select-none active:cursor-grabbing"
                    />
                  </AnimatePresence>
                </div>
                <StepButton side="previous" disabled={index === 0} onClick={() => go(-1)} />
                <StepButton side="next" disabled={index === last} onClick={() => go(1)} />
              </div>

              <div className="min-h-14 px-4 py-4 text-center text-sm text-white/80">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: duration.fast }}
                  >
                    {current.caption}
                  </motion.p>
                </AnimatePresence>
              </div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </DialogPrimitive.Root>
    </>
  );
}

function StepButton({
  side,
  disabled,
  onClick,
}: {
  side: "previous" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={side === "previous" ? "Previous photo" : "Next photo"}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/10 outline-none transition-opacity duration-(--duration-base) hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white disabled:pointer-events-none disabled:opacity-0 sm:grid",
        side === "previous" ? "left-4" : "right-4",
      )}
    >
      <Icon d={side === "previous" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </button>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export type { LightboxImage, LightboxProps, LightboxThumbProps };
export { Lightbox };
