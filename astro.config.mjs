import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ryanponce.com',
  // Keeps the spaces between words and logos when a line wraps in the source.
  compressHTML: false,
  trailingSlash: 'always',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
  image: { layout: 'constrained' },
});
