import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import {
	Carousel,
	CarouselContent,
	CarouselDots,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel';
import { Lightbox } from '@/components/ui/lightbox';
import { Toggle } from '@/components/ui/toggle';
import type { Photo } from '@/data/types';

const AUTOPLAY_MS = 5000;

interface Props {
	label: string;
	photos: Photo[];
}

/** One photo at a time. Picking it opens the same full-screen viewer as the grid. */
export const Slideshow = ({ label, photos }: Props) => {
	const [index, setIndex] = useState(0);
	const [playing, setPlaying] = useState(false);

	return (
		<Lightbox label={label} images={photos}>
			{(thumb) => (
				<div>
					<Carousel
						label={label}
						loop
						autoplay={playing ? AUTOPLAY_MS : undefined}
						onIndexChange={setIndex}
					>
						<CarouselContent className="gap-0 rounded-xl bg-muted">
							{photos.map((photo, i) => {
								const { onClick, ...button } = thumb(i);
								return (
									<CarouselItem key={photo.id}>
										<button
											{...button}
											onClick={() => {
												// Don't move on behind the viewer.
												setPlaying(false);
												onClick();
											}}
											className="group block aspect-3/2 max-h-[58svh] w-full cursor-zoom-in rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
										>
											<img
												src={photo.src}
												alt={photo.alt}
												loading={i === 0 ? 'eager' : 'lazy'}
												draggable={false}
												className="size-full object-contain group-data-viewing:invisible"
											/>
										</button>
									</CarouselItem>
								);
							})}
						</CarouselContent>
						<CarouselPrevious aria-label="Previous photo" className="left-3 size-11" />
						<CarouselNext aria-label="Next photo" className="right-3 size-11" />
						<CarouselDots />
					</Carousel>

					<div className="mt-3 flex items-center justify-between gap-4">
						<p aria-live={playing ? 'off' : 'polite'} className="text-sm">
							<span className="font-medium">{photos[index]?.caption}</span>{' '}
							<span className="ml-2 text-muted-foreground tabular-nums">
								{index + 1} / {photos.length}
							</span>
						</p>
						<Toggle variant="outline" pressed={playing} onPressedChange={setPlaying}>
							{playing ? <Pause /> : <Play />}
							Autoplay
						</Toggle>
					</div>
				</div>
			)}
		</Lightbox>
	);
};
