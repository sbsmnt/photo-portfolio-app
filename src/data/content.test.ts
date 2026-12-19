import { describe, expect, it } from 'vitest';
import { galleries, links } from './content';

const photos = galleries.flatMap((gallery) => gallery.photos);

describe('demo content', () => {
	it('uses the picsum seed pattern for every photo', () => {
		for (const gallery of galleries) {
			gallery.photos.forEach((photo, i) => {
				expect(photo.thumbnail).toBe(`https://picsum.photos/seed/${gallery.id}-${i + 1}/900/600`);
			});
		}
	});

	// This version is public: no real photos, and no links to real people.
	it('only points at placeholder images', () => {
		for (const url of photos.flatMap((p) => [p.src, p.thumbnail])) {
			expect(url).toMatch(/^https:\/\/picsum\.photos\/seed\//);
		}
	});

	it('only has mock links', () => {
		for (const { href, label } of links) {
			expect(new URL(href).hostname, label).toBe('example.com');
		}
	});

	it('gives every photo its own id and a description', () => {
		expect(new Set(photos.map(({ id }) => id)).size).toBe(photos.length);
		expect(photos.every(({ alt }) => alt.length > 0)).toBe(true);
	});
});
