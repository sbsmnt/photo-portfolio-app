"use client";

import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { Lightbox } from "@/components/ui/lightbox";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Photos of any shape, fitted together without cropping them.
 *
 *   <MasonryGallery
 *     label="Last summer"
 *     photos={[
 *       { src: "/dunes.jpg", alt: "Orange dunes", width: 1200, height: 800, caption: "Dunes" },
 *     ]}
 *   />
 *
 * "columns" stacks them in columns of the same width, and "rows" lines them up in rows of the
 * same height. Give each photo its real width and height: that's how everything has its place
 * before a single one has loaded.
 *
 * Photos glide to their new places when the list changes, so you can filter it or add more.
 * Picking one opens it in a Lightbox, unless it has an `href`. Tab goes through them in the order
 * you gave.
 */

type GalleryPhoto = {
  src: string;
  /** Describes the photo. */
  alt: string;
  /** Its real size, or any two numbers with the same shape. */
  width: number;
  height: number;
  /** Tells photos apart when the list changes. Default `src`. */
  id?: string;
  /** A smaller file for the gallery. Default `src`. */
  thumbnail?: string;
  caption?: React.ReactNode;
  /** Any CSS colour, shown until it has loaded. */
  color?: string;
  /** Goes here when picked, instead of opening it. */
  href?: string;
};

type Place = { x: number; y: number; width: number; height: number };
type Arrangement = { places: Place[]; height: number };

/** Each photo goes to the column that's shortest so far. */
function arrangeColumns(
  shapes: { width: number; height: number }[],
  width: number,
  { columnWidth, minColumns, gap }: { columnWidth: number; minColumns: number; gap: number },
): Arrangement {
  const count = Math.max(1, minColumns, Math.floor((width + gap) / (columnWidth + gap)));
  const each = (width - gap * (count - 1)) / count;
  const bottoms = new Array<number>(count).fill(0);
  const places = shapes.map((shape) => {
    const y = Math.min(...bottoms);
    const column = bottoms.indexOf(y);
    const height = each / ratioOf(shape);
    bottoms[column] = y + height + gap;
    return { x: column * (each + gap), y, width: each, height };
  });
  return { places, height: Math.max(0, Math.max(...bottoms) - gap) };
}

/** Fills each row to the edges, as near to `rowHeight` as it can get. */
function arrangeRows(
  shapes: { width: number; height: number }[],
  width: number,
  { rowHeight, gap }: { rowHeight: number; gap: number },
): Arrangement {
  const places: Place[] = [];
  let y = 0;
  const lay = (row: number[], height: number) => {
    let x = 0;
    for (const ratio of row) {
      places.push({ x, y, width: ratio * height, height });
      x += ratio * height + gap;
    }
    y += height + gap;
  };
  const fill = (row: number[]) =>
    (width - gap * (row.length - 1)) / row.reduce((sum, ratio) => sum + ratio, 0);

  let row: number[] = [];
  for (const shape of shapes) {
    const ratio = ratioOf(shape);
    const longer = [...row, ratio];
    if (fill(longer) > rowHeight) {
      row = longer;
      continue;
    }
    // With it the row is lower than asked, without it taller. Whichever is nearer.
    if (row.length > 0 && rowHeight - fill(longer) > fill(row) - rowHeight) {
      lay(row, fill(row));
      row = [ratio];
      if (fill(row) > rowHeight) continue;
      lay(row, fill(row));
    } else {
      lay(longer, fill(longer));
    }
    row = [];
  }
  // The last row isn't stretched, or one photo could fill the page.
  if (row.length > 0) lay(row, Math.min(rowHeight, fill(row)));
  return { places, height: Math.max(0, y - gap) };
}

const ratioOf = ({ width, height }: { width: number; height: number }) =>
  width > 0 && height > 0 ? width / height : 1;

type MasonryGalleryProps = Omit<React.ComponentProps<"div">, "children"> & {
  photos: GalleryPhoto[];
  /** Names the gallery for screen readers. */
  label: string;
  /** Default "columns". */
  layout?: "columns" | "rows";
  /** For "columns": the least a column can be, in pixels. Default 220. */
  columnWidth?: number;
  /** For "columns": never fewer than this, even on a phone. Default 2. */
  minColumns?: number;
  /** For "rows": about how tall a row is, in pixels. Default 200. */
  rowHeight?: number;
  /** Pixels between photos. Default 12. */
  gap?: number;
  /** When captions show over the photos. The viewer always has them. Default "hover". */
  captions?: "hover" | "always" | "never";
  /** What pointing at a photo does. "focus" dims the others. Default "zoom". */
  hover?: "zoom" | "focus" | "none";
};

function MasonryGallery({
  photos,
  label,
  layout = "columns",
  columnWidth = 220,
  minColumns = 2,
  rowHeight = 200,
  gap = 12,
  captions = "hover",
  hover = "zoom",
  className,
  ...props
}: MasonryGalleryProps) {
  const reduced = useReducedMotionConfig();
  const box = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const arranged = React.useMemo(() => {
    if (width <= 0) return null;
    return layout === "rows"
      ? arrangeRows(photos, width, { rowHeight, gap })
      : arrangeColumns(photos, width, { columnWidth, minColumns, gap });
  }, [photos, width, layout, rowHeight, columnWidth, minColumns, gap]);

  // They glide when the photos change, but keep up with the window as it's resized.
  const lastWidth = React.useRef(width);
  const resized = lastWidth.current !== width;
  React.useEffect(() => {
    lastWidth.current = width;
  });
  const transition = reduced || resized ? { duration: 0 } : spring.smooth;

  // The ones that open. Links aren't part of the viewer.
  const opening = photos.filter(({ href }) => !href);

  return (
    <div
      ref={box}
      data-slot="masonry-gallery"
      data-layout={layout}
      className={cn("w-full min-w-0", className)}
      {...props}
    >
      <Lightbox label={label} images={opening}>
        {(thumb) => {
          const tile = (photo: GalleryPhoto) => (
            <Tile
              photo={photo}
              captions={captions}
              hover={hover}
              thumb={photo.href ? undefined : thumb(opening.indexOf(photo))}
            />
          );
          // Until its width is known, and without JavaScript: the browser's own columns.
          if (!arranged) {
            return (
              <ul aria-label={label} className="columns-2 sm:columns-3" style={{ columnGap: gap }}>
                {photos.map((photo) => (
                  <li
                    key={photo.id ?? photo.src}
                    className="break-inside-avoid"
                    style={{ aspectRatio: ratioOf(photo), marginBottom: gap }}
                  >
                    {tile(photo)}
                  </li>
                ))}
              </ul>
            );
          }
          return (
            <motion.ul
              aria-label={label}
              initial={false}
              animate={{ height: arranged.height }}
              transition={transition}
              className="group/gallery relative"
            >
              <AnimatePresence initial={false}>
                {photos.map((photo, index) => {
                  const place = arranged.places[index];
                  return (
                    <motion.li
                      key={photo.id ?? photo.src}
                      initial={{ ...place, opacity: 0, scale: reduced ? 1 : 0.85 }}
                      animate={{ ...place, opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: reduced ? 1 : 0.85, pointerEvents: "none" }}
                      transition={transition}
                      className="absolute top-0 left-0"
                    >
                      {tile(photo)}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          );
        }}
      </Lightbox>
    </div>
  );
}

type Thumb = Parameters<NonNullable<React.ComponentProps<typeof Lightbox>["children"]>>[0];

function Tile({
  photo: { src, thumbnail, alt, caption, color, href },
  captions,
  hover,
  thumb,
}: {
  photo: GalleryPhoto;
  captions: NonNullable<MasonryGalleryProps["captions"]>;
  hover: NonNullable<MasonryGalleryProps["hover"]>;
  thumb?: ReturnType<Thumb>;
}) {
  const [loaded, setLoaded] = React.useState(false);
  const classes = cn(
    "group/tile relative block size-full overflow-hidden rounded-lg bg-muted outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    hover === "focus" &&
      "transition-opacity duration-(--duration-slow) group-hover/gallery:opacity-40 group-hover/gallery:hover:opacity-100",
  );
  const inside = (
    <>
      {/* biome-ignore lint/performance/noImgElement: framework-agnostic; pass optimised URLs as thumbnail and src */}
      <img
        // It may have loaded before React was there to hear it.
        ref={(node) => {
          if (node?.complete) setLoaded(true);
        }}
        src={thumbnail ?? src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onLoad={() => setLoaded(true)}
        // Shows its description, rather than an empty box.
        onError={() => setLoaded(true)}
        className={cn(
          "size-full object-cover transition-[opacity,scale] duration-(--duration-slow) ease-(--ease-smooth) group-data-viewing/tile:invisible",
          hover === "zoom" && "group-hover/tile:scale-[1.04] motion-reduce:scale-none",
          !loaded && "opacity-0",
        )}
      />
      {caption && captions !== "never" && (
        <span
          className={cn(
            "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-3 pt-8 pb-2.5 text-left text-sm text-white group-data-viewing/tile:hidden",
            captions === "hover" &&
              "translate-y-2 opacity-0 transition-[opacity,translate] duration-(--duration-slow) ease-(--ease-smooth) group-hover/tile:translate-y-0 group-hover/tile:opacity-100 group-focus-visible/tile:translate-y-0 group-focus-visible/tile:opacity-100 motion-reduce:translate-y-0",
          )}
        >
          {caption}
        </span>
      )}
    </>
  );
  const style = color ? { backgroundColor: color } : undefined;
  if (href) {
    return (
      <a href={href} className={classes} style={style}>
        {inside}
      </a>
    );
  }
  return (
    <button {...thumb} type="button" className={cn(classes, "cursor-zoom-in")} style={style}>
      {inside}
    </button>
  );
}

export { arrangeColumns, arrangeRows, type GalleryPhoto, MasonryGallery, type MasonryGalleryProps };
