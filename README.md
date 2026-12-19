# Photo Portfolio

A single-page photography portfolio built with Vite, React 19, TypeScript and [Eira](https://github.com/sbsmnt/eira-ui) components.

This is the demo version: the photos are placeholders from [picsum.photos](https://picsum.photos) and the name and links are made up.

## Features

- Galleries in tabs, kept in the URL (`#/street`), so they can be shared and back/forward work
- Grid or slideshow, remembered between visits
- A full-screen viewer with swipe, arrow keys and Escape
- Light and dark themes, following the system until you choose
- Keyboard and screen reader support, and no motion for people who ask for less

## Scripts

| Command            | Description                         |
| ------------------ | ----------------------------------- |
| `npm run dev`      | Start the dev server                |
| `npm run build`    | Type-check, then build into `dist/` |
| `npm run preview`  | Serve the production build          |
| `npm run lint`     | Check linting and formatting        |
| `npm run lint:fix` | Fix what can be fixed               |
| `npm run test:run` | Run the tests once                  |

`dist/` is plain static files with relative URLs, so it works from a subfolder such as GitHub Pages.

## Content

The name, galleries, photos and links are all in [`src/data/content.ts`](src/data/content.ts). The name is also in `index.html` and `public/manifest.json`. Photos follow this pattern, where the same seed always gives the same picture:

```
https://picsum.photos/seed/{category-name-number}/900/600
```

The viewer and the slideshow ask for the same seed at 1800×1200. A test fails if anything here points at an image that isn't a placeholder.

## Eira components

`src/components/ui/`, `src/lib/motion.ts` and `src/lib/utils.ts` come from Eira, and Biome leaves them alone. `components.json` points the `@eira` registry at a local Eira docs server, so start that first (`pnpm dev` in the Eira repo, port 3000), then:

```bash
npx shadcn@latest add @eira/card
```

The CLI may replace `src/lib/utils.ts` and add the `cn` package. Keep the `clsx` + `tailwind-merge` version.
