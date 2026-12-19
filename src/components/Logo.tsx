import { Aperture } from 'lucide-react';
import { motion, useReducedMotionConfig, useScroll, useSpring, useTransform } from 'motion/react';

/** An aperture that turns as the page scrolls. */
export const Logo = () => {
	const still = useReducedMotionConfig();
	const { scrollY } = useScroll();
	const turn = useSpring(
		useTransform(scrollY, (y) => y / 3),
		{ stiffness: 120, damping: 14 },
	);

	return (
		<motion.span style={still ? undefined : { rotate: turn }} className="inline-flex text-primary">
			<Aperture className="size-5" />
		</motion.span>
	);
};
