import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { PrintPile } from './PrintPile';

const photos = ['One', 'Two', 'Three'].map((caption) => ({
	id: caption,
	src: `/${caption}.jpg`,
	thumbnail: `/${caption}.jpg`,
	alt: caption,
	caption,
}));

const topPrint = () =>
	['One', 'Two', 'Three'].find(
		(caption) => screen.getByText(caption).parentElement?.style.zIndex === '3',
	);

it('goes through the prints and round again', async () => {
	const user = userEvent.setup();
	render(<PrintPile photos={photos} />);
	const pile = screen.getByRole('button', { name: 'Next print' });
	expect(topPrint()).toBe('One');
	await user.click(pile);
	expect(topPrint()).toBe('Two');
	await user.keyboard('{Enter}');
	expect(topPrint()).toBe('Three');
	await user.click(pile);
	expect(topPrint()).toBe('One');
});
