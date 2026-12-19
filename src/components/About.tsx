import { PrintPile } from '@/components/PrintPile';
import { Button } from '@/components/ui/button';
import { ScrollReveal, ScrollRevealGroup } from '@/components/ui/scroll-reveal';
import { TextEffect } from '@/components/ui/text-effect';
import { galleries, links } from '@/data/content';

/** The first photo of each gallery. */
const prints = galleries.flatMap(({ photos }) => photos.slice(0, 1));

export const About = () => (
	<section
		id="about"
		aria-labelledby="about-title"
		className="scroll-mt-28 overflow-x-clip border-t bg-surface"
	>
		<div className="shell grid items-center gap-8 py-16 md:grid-cols-2 md:gap-16 md:py-24">
			<ScrollReveal effect="tilt">
				<PrintPile photos={prints} />
			</ScrollReveal>
			<ScrollRevealGroup>
				<div>
					<TextEffect
						as="h2"
						id="about-title"
						className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
					>
						Places, people and things that make me feel something.
					</TextEffect>
					<ScrollReveal className="mt-4 max-w-prose leading-relaxed text-muted-foreground">
						<p>
							I like to document my life through pictures: mostly urban scenes, landscapes,
							architecture and some street photography.
						</p>
					</ScrollReveal>
					<ul className="mt-8 flex flex-wrap gap-2">
						{links.map(({ href, label, icon: Icon }) => (
							<ScrollReveal as="li" effect="pop" key={href}>
								<Button asChild variant="outline">
									<a href={href} target="_blank" rel="noreferrer">
										<Icon />
										{label}
									</a>
								</Button>
							</ScrollReveal>
						))}
					</ul>
				</div>
			</ScrollRevealGroup>
		</div>
	</section>
);
