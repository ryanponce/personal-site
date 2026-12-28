import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import markdown from './integrations/markdown.mjs';
import { findPhoto, photoAttributes } from './src/photos.mjs';

/**
 * Turns the plain photos in a post into ones that come in several sizes, and says how wide each really is,
 * so a row of three doesn't download three full-size files.
 */
const photosInPosts = {
  name: 'photos-in-posts',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      for (const { pathname } of pages.filter((page) => /^posts\/.+/.test(page.pathname))) {
        const file = fileURLToPath(new URL(`${pathname.replace(/\/$/, '')}/index.html`, dir));
        const html = await readFile(file, 'utf8');
        const fixed = html.replace(/<p>\s*(?:<img [^>]+>\s*)+<\/p>/g, (row) => {
          const count = row.match(/<img /g).length;
          const sizes = `(max-width: 668px) ${Math.round(100 / count)}vw, ${Math.round(620 / count)}px`;
          return row.replace(/<img src="(https:\/\/img\.ryanponce\.com\/[^"]+)"/g, (_, url) => {
            const attributes = { ...photoAttributes(findPhoto(url)), sizes, loading: 'lazy', decoding: 'async' };
            return `<img ${Object.entries(attributes).map(([name, value]) => `${name}="${value}"`).join(' ')}`;
          });
        });
        await writeFile(file, fixed);
      }
    },
  },
};

export default defineConfig({
  site: 'https://ryanponce.com',
  // Keeps the spaces between words and logos when a line wraps in the source.
  compressHTML: false,
  trailingSlash: 'always',
  integrations: [sitemap(), photosInPosts, markdown()],
  build: { inlineStylesheets: 'always' },
  image: { layout: 'constrained' },
});
