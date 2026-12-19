import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	// Relative asset urls, so the build works from any folder (e.g. GitHub Pages).
	base: './',
	plugins: [react(), tailwindcss()],
	resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
	test: {
		environment: 'jsdom',
		setupFiles: ['./src/test/setup.ts'],
		css: true,
		coverage: {
			include: ['src/**/*.{ts,tsx}'],
			exclude: ['src/main.tsx', 'src/test/**'],
		},
	},
});
