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
        const width = html.includes('prose story') ? 980 : 620;
        const fixed = html.replace(/<p>\s*(?:<img [^>]+>\s*)+<\/p>/g, (row) => {
          const count = row.match(/<img /g).length;
          const sizes = `(max-width: ${width + 48}px) ${Math.round(100 / count)}vw, ${Math.round(width / count)}px`;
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
  image: { layout: 'constrained' },
});
