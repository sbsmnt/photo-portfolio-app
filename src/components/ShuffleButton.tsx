import { Dices } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { spring } from '@/lib/motion';

export const ShuffleButton = ({ onShuffle }: { onShuffle: () => void }) => {
	const [rolls, setRolls] = useState(0);

	return (
		<>
			<MagneticButton
				variant="outline"
				onClick={() => {
					setRolls(rolls + 1);
					onShuffle();
				}}
			>
				<motion.span
					className="inline-flex"
					initial={false}
					animate={{ rotate: rolls * 360 }}
					transition={spring.smooth}
				>
					<Dices />
				</motion.span>
				Shuffle
			</MagneticButton>
			<span role="status" className="sr-only">
				{/* The key makes it new each time, so it's read out again. */}
				{rolls > 0 && <span key={rolls}>Photos shuffled</span>}
			</span>
		</>
	);
};
