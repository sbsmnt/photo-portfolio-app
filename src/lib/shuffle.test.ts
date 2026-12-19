import { describe, expect, it } from 'vitest';
import { shuffle } from './shuffle';

describe('shuffle', () => {
	it('keeps every item and leaves the original alone', () => {
		const items = [1, 2, 3, 4, 5];
		expect(shuffle(items).sort()).toEqual([1, 2, 3, 4, 5]);
		expect(items).toEqual([1, 2, 3, 4, 5]);
	});

	it('always changes the order', () => {
		// Just under 1 swaps each item with itself.
		expect(shuffle([1, 2, 3], () => 0.999)).toEqual([2, 3, 1]);
	});

	it('copes with nothing to shuffle', () => {
		expect(shuffle([])).toEqual([]);
		expect(shuffle([1])).toEqual([1]);
	});
});
