import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { siteName } from '@/data/content';
import type { Gallery } from '@/data/types';

/** Must be inside the `Tabs` that holds the galleries. */
export const Header = ({ galleries }: { galleries: Gallery[] }) => (
	<header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
		<div className="shell grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-3 md:grid-cols-[1fr_auto_1fr]">
			<a
				href={`#/${galleries[0]?.id ?? ''}`}
				className="flex w-fit items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<Logo />
				<span>
					{siteName}{' '}
					<span className="hidden font-normal text-muted-foreground sm:inline">Photography</span>
				</span>
			</a>

			<TabsList
				variant="pills"
				aria-label="Galleries"
				className="order-last col-span-2 w-full md:order-none md:col-span-1 md:w-fit"
			>
				{galleries.map(({ id, label }) => (
					<TabsTrigger key={id} value={id} className="flex-1 px-4">
						{label}
					</TabsTrigger>
				))}
			</TabsList>

			<div className="flex items-center justify-end gap-1">
				<Button asChild variant="ghost">
					<a href="#about">About</a>
				</Button>
				<ThemeToggle />
			</div>
		</div>
	</header>
);
