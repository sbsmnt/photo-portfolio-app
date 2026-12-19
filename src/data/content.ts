import { Camera, Globe, Images } from 'lucide-react';
import type { Gallery, Photo, SiteLink } from './types';

/**
 * Everything that's particular to this version of the site: name, galleries and links.
 * This is the demo version, so the photos are placeholders and the name and links are made up.
 */

/** Divides by 1, 2, 3 and 4, so the grid's last row is always full. */
const PHOTOS_PER_GALLERY = 12;

/** https://picsum.photos/seed/{category-name-number}/900/600. The same seed is always the same picture. */
export const picsumUrl = (seed: string, width = 900, height = 600) =>
	`https://picsum.photos/seed/${seed}/${width}/${height}`;

const mockPhotos = (category: string, label: string): Photo[] =>
	Array.from({ length: PHOTOS_PER_GALLERY }, (_, i) => {
		const id = `${category}-${i + 1}`;
		const title = `${label} ${String(i + 1).padStart(2, '0')}`;
		return {
			id,
			src: picsumUrl(id, 1800, 1200),
			thumbnail: picsumUrl(id),
			alt: title,
			caption: title,
		};
	});

/** Whose site it is. index.html and public/manifest.json have it too. */
export const siteName = 'Golden Hour';

export const galleries: Gallery[] = [
	{
		id: 'urban',
		label: 'Urban',
		description: 'Architecture, lines and light in the city.',
		photos: mockPhotos('urban', 'Urban'),
	},
	{
		id: 'street',
		label: 'Street',
		description: 'Candid moments of people and places.',
		photos: mockPhotos('street', 'Street'),
	},
	{
		id: 'landscape',
		label: 'Landscape',
		description: 'Quiet, open spaces away from the noise.',
		photos: mockPhotos('landscape', 'Landscape'),
	},
];

export const links: SiteLink[] = [
	{ href: 'https://example.com/instagram', label: 'Instagram', icon: Camera },
	{ href: 'https://example.com/unsplash', label: 'Unsplash', icon: Images },
	{ href: 'https://example.com/', label: 'Website', icon: Globe },
];
