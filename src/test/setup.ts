import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Browser features jsdom doesn't have.
class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);
vi.stubGlobal('matchMedia', (query: string) => ({
	matches: false,
	media: query,
	addEventListener: () => {},
	removeEventListener: () => {},
	addListener: () => {},
	removeListener: () => {},
}));
Element.prototype.scrollTo = () => {};

afterEach(() => {
	cleanup();
	window.localStorage.clear();
	window.history.replaceState(null, '', '/');
	document.documentElement.className = '';
});
