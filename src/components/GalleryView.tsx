import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import { ShuffleButton } from '@/components/ShuffleButton';
import { Slideshow } from '@/components/Slideshow';
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from '@/components/ui/empty';
import { MasonryGallery } from '@/components/ui/masonry-gallery';
import { TextEffect } from '@/components/ui/text-effect';
import { ViewToggle } from '@/components/ViewToggle';
import type { Gallery } from '@/data/types';
import type { ViewMode } from '@/hooks/useViewMode';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';

/** Every tile has this shape, whatever the photo's. The viewer shows it whole. */
const TILE = { width: 3, height: 2 };

interface Props {
	gallery: Gallery;
	view: ViewMode;
	onViewChange: (view: ViewMode) => void;
}

export const GalleryView = ({ gallery, view, onViewChange }: Props) => {
	const { label, description } = gallery;
	const [photos, setPhotos] = useState(gallery.photos);
	// Dealt once. After that a shuffled photo glides, and dealing it again would hide that.
	const dealt = photos === gallery.photos;
	const photosLabel = `${label} photos`;

	return (
		<>
			<div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
				<div>
					<TextEffect
						as="h1"
						by="letter"
						trigger="mount"
						className="text-4xl font-semibold tracking-tight sm:text-5xl"
					>
						{label}
					</TextEffect>
					<p className="mt-2 text-muted-foreground">{description}</p>
				</div>
				{photos.length > 0 && (
					<div className="flex flex-wrap items-center gap-2">
						{view === 'grid' && <ShuffleButton onShuffle={() => setPhotos(shuffle)} />}
						<ViewToggle mode={view} onChange={onViewChange} />
					</div>
				)}
			</div>

			{photos.length === 0 ? (
				<Empty className="border">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ImageOff />
						</EmptyMedia>
						<EmptyTitle>No photos yet</EmptyTitle>
						<EmptyDescription>This gallery is still being put together.</EmptyDescription>
					</EmptyHeader>
				</Empty>
			) : view === 'grid' ? (
				<MasonryGallery
					label={photosLabel}
					photos={photos.map((photo) => ({ ...photo, ...TILE }))}
					columnWidth={320}
					minColumns={1}
					className={cn('prints', dealt && 'prints-dealt')}
				/>
			) : (
				<Slideshow label={photosLabel} photos={photos} />
			)}
		</>
	);
};
