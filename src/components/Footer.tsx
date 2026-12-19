import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { links, siteName } from '@/data/content';

export const Footer = () => (
	<footer className="border-t">
		<div className="shell flex items-center justify-between gap-4 py-4">
			<p className="text-sm text-muted-foreground">
				© {new Date().getFullYear()} {siteName}
			</p>
			<ul className="flex gap-1">
				{links.map(({ href, label, icon: Icon }) => (
					<li key={href}>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button asChild variant="ghost" size="icon">
									<a href={href} target="_blank" rel="noreferrer" aria-label={label}>
										<Icon />
									</a>
								</Button>
							</TooltipTrigger>
							<TooltipContent>{label}</TooltipContent>
						</Tooltip>
					</li>
				))}
			</ul>
		</div>
	</footer>
);
