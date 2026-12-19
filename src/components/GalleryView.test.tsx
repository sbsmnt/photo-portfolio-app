import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GalleryView } from './GalleryView';

describe('GalleryView', () => {
	it('says so when a gallery has no photos', () => {
		const gallery = { id: 'new', label: 'New', description: 'Soon.', photos: [] };
		render(<GalleryView gallery={gallery} view="grid" onViewChange={vi.fn()} />);
		expect(screen.getByText('No photos yet')).toBeInTheDocument();
		expect(screen.queryByRole('group', { name: 'View as' })).not.toBeInTheDocument();
	});
});
