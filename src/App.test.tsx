import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { galleries } from './data/content';

// Written against whatever the content is, so the same tests run on every version of the site.
const [first, second] = galleries;
if (!first || !second) throw new Error('The site needs at least two galleries');
const total = first.photos.length;
const alt = (i: number) => first.photos[i]?.alt ?? '';

const grid = () => screen.getByRole('list', { name: `${first.label} photos` });

describe('App', () => {
	it('opens on the first gallery, as a grid of all its photos', () => {
		render(<App />);
		expect(screen.getByRole('heading', { level: 1, name: first.label })).toBeInTheDocument();
		expect(screen.getByRole('tab', { name: first.label, selected: true })).toBeInTheDocument();
		expect(within(grid()).getAllByRole('button')).toHaveLength(total);
	});

	it('changes gallery from the tabs, and puts it in the URL', async () => {
		const user = userEvent.setup();
		render(<App />);
		await user.click(screen.getByRole('tab', { name: second.label }));
		expect(screen.getByRole('heading', { level: 1, name: second.label })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { level: 1, name: first.label })).not.toBeInTheDocument();
		expect(window.location.hash).toBe(`#/${second.id}`);
	});

	it('switches to the slideshow and remembers it', async () => {
		const user = userEvent.setup();
		const { unmount } = render(<App />);
		await user.click(screen.getByRole('radio', { name: 'Slideshow' }));
		expect(screen.getByRole('region', { name: `${first.label} photos` })).toBeInTheDocument();
		expect(screen.getAllByRole('group', { name: / of / })).toHaveLength(total);

		unmount();
		render(<App />);
		expect(screen.getByRole('radio', { name: 'Slideshow' })).toBeChecked();
	});

	it('browses the viewer with the keyboard, then puts focus back on the photo', async () => {
		const user = userEvent.setup();
		render(<App />);
		await user.click(within(grid()).getByRole('button', { name: new RegExp(`^${alt(0)}`) }));

		const viewer = screen.getByRole('dialog', { name: `${first.label} photos` });
		expect(within(viewer).getByText(`Photo 1 of ${total}`)).toBeInTheDocument();
		await user.keyboard('{ArrowRight}');
		expect(within(viewer).getByText(`Photo 2 of ${total}`)).toBeInTheDocument();

		await user.keyboard('{Escape}');
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		await waitFor(() =>
			expect(within(grid()).getByRole('button', { name: new RegExp(`^${alt(1)}`) })).toHaveFocus(),
		);
	});

	it('stops autoplay when a slide is opened', async () => {
		const user = userEvent.setup();
		render(<App />);
		await user.click(screen.getByRole('radio', { name: 'Slideshow' }));
		const autoplay = screen.getByRole('button', { name: 'Autoplay' });
		await user.click(autoplay);
		expect(autoplay).toHaveAttribute('aria-pressed', 'true');

		await user.click(screen.getByRole('button', { name: alt(0) }));
		expect(screen.getByRole('dialog')).toBeInTheDocument();
		expect(autoplay).toHaveAttribute('aria-pressed', 'false');
	});

	it('shuffles the photos, keeping them all', async () => {
		const user = userEvent.setup();
		render(<App />);
		const names = () =>
			within(grid())
				.getAllByRole('img')
				.map((img) => img.getAttribute('alt'));
		const before = names();
		await user.click(screen.getByRole('button', { name: 'Shuffle' }));
		expect(names()).not.toEqual(before);
		expect(names().sort()).toEqual(before.sort());
		expect(screen.getByText('Photos shuffled')).toBeInTheDocument();
	});

	it('switches theme and remembers it', async () => {
		const user = userEvent.setup();
		render(<App />);
		await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
		expect(document.documentElement).toHaveClass('dark');
		expect(localStorage.getItem('theme')).toBe('dark');
		expect(
			await screen.findByRole('button', { name: 'Switch to light theme' }),
		).toBeInTheDocument();
	});
});
