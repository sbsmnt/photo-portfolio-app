import { useCallback, useEffect, useState } from 'react';

const parseHash = (ids: readonly string[]) => {
	const id = window.location.hash.replace(/^#\/?/, '');
	return ids.includes(id) ? id : null;
};

/**
 * Keeps the open gallery in the URL hash (`#/street`), so it can be shared, bookmarked and
 * reached with back/forward. Other hashes (such as `#about`) leave it as it is.
 * `ids` must be stable between renders.
 */
export const useHashGallery = (ids: readonly string[]) => {
	const [id, setId] = useState(() => parseHash(ids) ?? ids[0] ?? '');

	useEffect(() => {
		const onHashChange = () => {
			const next = parseHash(ids);
			if (next) setId(next);
		};
		window.addEventListener('hashchange', onHashChange);
		return () => window.removeEventListener('hashchange', onHashChange);
	}, [ids]);

	const select = useCallback((next: string) => {
		setId(next);
		window.location.hash = `#/${next}`;
	}, []);

	return [id, select] as const;
};
