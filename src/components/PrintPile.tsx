import { motion } from 'motion/react';
import { useRef, useState } from 'react';
import type { Photo } from '@/data/types';
import { spring } from '@/lib/motion';

/** How each print lies, from the top of the pile down. Deeper ones lie like the last. */
const LIES = [
	{ rotate: -2, scale: 1, x: 0, y: 0 },
	{ rotate: 5, scale: 0.97, x: 14, y: 6 },
	{ rotate: -8, scale: 0.94, x: -14, y: 10 },
];

/** Past either of these, letting go sends the print to the bottom. */
const FLICK = { distance: 80, velocity: 400 };

/** A pile of prints. Press it, or flick the top one aside, to see the next. */
export const PrintPile = ({ photos }: { photos: Photo[] }) => {
	const [top, setTop] = useState(0);
	// Letting go of a print is also a click on the pile, which mustn't count twice.
	const dragged = useRef(false);
	const next = () => setTop((current) => (current + 1) % photos.length);

	if (photos.length === 0) return null;
	return (
		<button
			type="button"
			aria-label="Next print"
			onPointerDown={() => {
				dragged.current = false;
			}}
			onClick={() => {
				if (!dragged.current) next();
			}}
			className="relative mx-auto block aspect-5/4 w-full max-w-xl cursor-grab touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-surface active:cursor-grabbing"
		>
			{photos.map((photo, i) => {
				const depth = (i - top + photos.length) % photos.length;
				return (
					<motion.span
						key={photo.id}
						initial={false}
						animate={LIES[Math.min(depth, LIES.length - 1)]}
						whileHover={depth === 0 ? { rotate: 0, scale: 1.02 } : undefined}
						transition={spring.smooth}
						style={{ zIndex: photos.length - depth }}
						drag={depth === 0 ? 'x' : false}
						dragSnapToOrigin
						onDragStart={() => {
							dragged.current = true;
						}}
						onDragEnd={(_, { offset, velocity }) => {
							if (Math.abs(offset.x) > FLICK.distance || Math.abs(velocity.x) > FLICK.velocity) {
								next();
							}
						}}
						className="absolute inset-x-[6%] top-[4%] flex flex-col rounded-lg border bg-background p-2 shadow-lg sm:p-3"
					>
						<img
							src={photo.thumbnail}
							alt=""
							loading="lazy"
							draggable={false}
							className="aspect-3/2 w-full rounded-sm bg-muted object-cover"
						/>
						<span className="pt-2 text-center text-sm text-muted-foreground sm:pt-3">
							{photo.caption}
						</span>
					</motion.span>
				);
			})}
		</button>
	);
};
