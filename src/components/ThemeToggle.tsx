import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { duration, ease, spring } from '@/lib/motion';

/** Also read by the script in index.html, which sets the theme before the first paint. */
const STORAGE_KEY = 'theme';

const isDark = () => document.documentElement.classList.contains('dark');
const setDark = (dark: boolean) => document.documentElement.classList.toggle('dark', dark);

/** The class on <html> is the only record of the theme, so watch that. */
const subscribe = (onChange: () => void) => {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributeFilter: ['class'] });
	return () => observer.disconnect();
};

const hasChosen = () => {
	try {
		return localStorage.getItem(STORAGE_KEY) !== null;
	} catch {
		return false;
	}
};

/** Changes the theme in a circle that grows from `button`, in browsers that can. */
const spreadFrom = async (button: HTMLElement | null, change: () => void) => {
	if (!button || !document.startViewTransition) return change();
	const { left, top, width, height } = button.getBoundingClientRect();
	const x = left + width / 2;
	const y = top + height / 2;
	const radius = Math.hypot(
		Math.max(x, window.innerWidth - x),
		Math.max(y, window.innerHeight - y),
	);
	try {
		await document.startViewTransition(change).ready;
		document.documentElement.animate(
			{ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
			{
				duration: duration.slow * 2 * 1000,
				easing: `cubic-bezier(${ease.emphasized.join()})`,
				pseudoElement: '::view-transition-new(root)',
			},
		);
	} catch {
		// Skipped, as when it's pressed again midway. The theme has still changed.
	}
};

export const ThemeToggle = () => {
	const button = useRef<HTMLButtonElement>(null);
	const reduced = useReducedMotionConfig();
	const dark = useSyncExternalStore(subscribe, isDark);

	// Follow the system until the visitor chooses.
	useEffect(() => {
		const system = window.matchMedia('(prefers-color-scheme: dark)');
		const follow = () => {
			if (!hasChosen()) setDark(system.matches);
		};
		system.addEventListener('change', follow);
		return () => system.removeEventListener('change', follow);
	}, []);

	const toggle = () => {
		const next = !isDark();
		if (reduced) setDark(next);
		else spreadFrom(button.current, () => setDark(next));
		try {
			localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
		} catch {
			// Storage can be blocked. The choice then lasts until the page is reloaded.
		}
	};

	return (
		<Button
			ref={button}
			variant="ghost"
			size="icon"
			onClick={toggle}
			aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
		>
			<AnimatePresence mode="popLayout" initial={false}>
				<motion.span
					key={dark ? 'dark' : 'light'}
					className="inline-flex"
					initial={{ opacity: 0, rotate: -90, scale: 0.4 }}
					animate={{ opacity: 1, rotate: 0, scale: 1 }}
					exit={{ opacity: 0, rotate: 90, scale: 0.4 }}
					transition={spring.snappy}
				>
					{dark ? <Moon /> : <Sun />}
				</motion.span>
			</AnimatePresence>
		</Button>
	);
};
