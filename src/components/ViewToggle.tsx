import { GalleryHorizontal, LayoutGrid } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle';
import type { ViewMode } from '@/hooks/useViewMode';

interface Props {
	mode: ViewMode;
	onChange: (mode: ViewMode) => void;
}

export const ViewToggle = ({ mode, onChange }: Props) => (
	<ToggleGroup
		type="single"
		variant="outline"
		aria-label="View as"
		value={mode}
		// Pressing the chosen one again gives "": keep it chosen.
		onValueChange={(next) => next && onChange(next as ViewMode)}
	>
		<ToggleGroupItem value="grid">
			<LayoutGrid />
			Grid
		</ToggleGroupItem>
		<ToggleGroupItem value="slideshow">
			<GalleryHorizontal />
			Slideshow
		</ToggleGroupItem>
	</ToggleGroup>
);
