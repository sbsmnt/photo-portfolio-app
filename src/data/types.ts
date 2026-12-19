import type { LucideIcon } from 'lucide-react';

export interface Photo {
	id: string;
	/** Full-size file, for the viewer and the slideshow */
	src: string;
	/** Smaller file, for the grid */
	thumbnail: string;
	/** Describes the photo for people who can't see it */
	alt: string;
	caption: string;
}

export interface Gallery {
	/** Used in the URL: `#/urban` */
	id: string;
	label: string;
	description: string;
	photos: Photo[];
}

export interface SiteLink {
	href: string;
	label: string;
	icon: LucideIcon;
}
