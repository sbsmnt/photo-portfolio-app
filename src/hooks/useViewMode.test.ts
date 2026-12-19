import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useViewMode } from './useViewMode';

describe('useViewMode', () => {
	it('defaults to grid', () => {
		const { result } = renderHook(() => useViewMode());
		expect(result.current[0]).toBe('grid');
	});

	it('persists the chosen mode', () => {
		const { result } = renderHook(() => useViewMode());
		act(() => result.current[1]('slideshow'));
		expect(result.current[0]).toBe('slideshow');

		const { result: next } = renderHook(() => useViewMode());
		expect(next.current[0]).toBe('slideshow');
	});
});
