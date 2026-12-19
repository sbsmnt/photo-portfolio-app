import { useCallback, useState } from 'react';

export type ViewMode = 'grid' | 'slideshow';

const STORAGE_KEY = 'portfolio:view-mode';

const readStoredMode = (): ViewMode => {
	try {
		const value = window.localStorage.getItem(STORAGE_KEY);
		return value === 'slideshow' ? 'slideshow' : 'grid';
	} catch {
		return 'grid';
	}
};

/** Remembers the visitor's preferred view between visits. */
export const useViewMode = () => {
	const [mode, setMode] = useState<ViewMode>(readStoredMode);

	const changeMode = useCallback((next: ViewMode) => {
		setMode(next);
		try {
			window.localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Storage can be unavailable (private mode); the choice just won't persist.
		}
	}, []);

	return [mode, changeMode] as const;
};
