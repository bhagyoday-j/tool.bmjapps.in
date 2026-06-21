// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://tools.bmjapps.in',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.match(/\/(404|403|500|503)\/?$/),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
