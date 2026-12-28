import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import markdown from './integrations/markdown.mjs';

/** Tells the browser how wide each photo in a post really is, so a row of three doesn't download three full-size files. */
const photoSizes = {
  name: 'photo-sizes',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      for (const { pathname } of pages.filter((page) => /^posts\/.+/.test(page.pathname))) {
        const file = fileURLToPath(new URL(`${pathname.replace(/\/$/, '')}/index.html`, dir));
        const html = await readFile(file, 'utf8');
        const fixed = html.replace(/<p>\s*(?:<img [^>]+>\s*)+<\/p>/g, (row) => {
          const count = row.match(/<img /g).length;
          const sizes = `(max-width: 668px) ${Math.round(100 / count)}vw, ${Math.round(620 / count)}px`;
          return row.replace(/ sizes="[^"]*"/g, ` sizes="${sizes}"`);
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
  integrations: [sitemap(), photoSizes, markdown()],
  build: { inlineStylesheets: 'always' },
  // The sizes made for photos in posts. Phones and rows of small photos need the ones under 800.
  image: { layout: 'constrained', breakpoints: [240, 360, 480, 640, 800, 1240, 1600, 2400] },
});
