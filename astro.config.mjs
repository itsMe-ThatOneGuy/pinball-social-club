// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	site: 'https://itsMe-ThatOneGuy.github.io',
	base: '/pinball-social-club',
	vite: {
		plugins: [tailwindcss()],
	},
});
