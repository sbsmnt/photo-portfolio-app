import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useHashGallery } from './useHashGallery';

const ids = ['one', 'two', 'three'];

const goTo = (hash: string) =>
	act(() => {
		window.history.replaceState(null, '', hash);
		window.dispatchEvent(new HashChangeEvent('hashchange'));
	});

describe('useHashGallery', () => {
	it('starts with the first gallery', () => {
		const { result } = renderHook(() => useHashGallery(ids));
		expect(result.current[0]).toBe('one');
	});

	it('starts with the gallery in the hash', () => {
		window.history.replaceState(null, '', '#/three');
		const { result } = renderHook(() => useHashGallery(ids));
		expect(result.current[0]).toBe('three');
	});

	it('follows the hash, and ignores ones that are not galleries', () => {
		const { result } = renderHook(() => useHashGallery(ids));
		goTo('#/two');
		expect(result.current[0]).toBe('two');
		goTo('#about');
		expect(result.current[0]).toBe('two');
	});

	it('puts the chosen gallery in the hash', () => {
		const { result } = renderHook(() => useHashGallery(ids));
		act(() => result.current[1]('three'));
		expect(result.current[0]).toBe('three');
		expect(window.location.hash).toBe('#/three');
	});
});
