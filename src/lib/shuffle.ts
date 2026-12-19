/** The same items in another order. With two or more different ones, it's never the order they were in. */
export const shuffle = <T>(items: readonly T[], random = Math.random): T[] => {
	const next = [...items];
	for (let i = next.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[next[i], next[j]] = [next[j] as T, next[i] as T];
	}
	// Came out the same, so move the first to the end.
	if (next.every((item, i) => item === items[i])) next.push(...next.splice(0, 1));
	return next;
};
