import { MotionConfig } from 'motion/react';
import { About } from '@/components/About';
import { Footer } from '@/components/Footer';
import { GalleryView } from '@/components/GalleryView';
import { Header } from '@/components/Header';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { TooltipProvider } from '@/components/ui/tooltip';
import { galleries } from '@/data/content';
import { useHashGallery } from '@/hooks/useHashGallery';
import { useViewMode } from '@/hooks/useViewMode';

const galleryIds = galleries.map(({ id }) => id);

export const App = () => {
	const [galleryId, selectGallery] = useHashGallery(galleryIds);
	const [view, setView] = useViewMode();

	return (
		<MotionConfig reducedMotion="user">
			<TooltipProvider>
				<a
					href="#gallery"
					className="sr-only z-50 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
				>
					Skip to photos
				</a>
				{/* Around the whole page, as the header only sticks within it. */}
				<Tabs value={galleryId} onValueChange={selectGallery} className="gap-0">
					<Header galleries={galleries} />
					<main
						id="gallery"
						tabIndex={-1}
						className="shell scroll-mt-28 py-8 outline-none sm:py-12"
					>
						{galleries.map((gallery) => (
							<TabsContent key={gallery.id} value={gallery.id}>
								<GalleryView gallery={gallery} view={view} onViewChange={setView} />
							</TabsContent>
						))}
					</main>
					<About />
					<Footer />
				</Tabs>
			</TooltipProvider>
		</MotionConfig>
	);
};
