import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';

/**
 * Writes a Markdown copy of every page next to it (/about-me/index.md) and lists them in /llms.txt,
 * so AI agents can read the site without the HTML. Both come from the built pages, so they always match.
 */
export default function markdown() {
  let site;

  return {
    name: 'markdown',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
      },
      'astro:build:done': async ({ dir, pages }) => {
        const copies = [];

        for (const { pathname } of pages.filter((page) => !page.pathname.startsWith('404'))) {
          const folder = pathname.replace(/\/?$/, '/').replace(/^\//, '');
          const html = await readFile(fileURLToPath(new URL(`${folder}index.html`, dir)), 'utf8');
          const url = new URL(folder, site).href;
          const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/)[1];
          await writeFile(fileURLToPath(new URL(`${folder}index.md`, dir)), `${toMarkdown(main, url)}\n\nSource: ${url}\n`);
          copies.push({
            folder,
            url: `${url}index.md`,
            title: folder ? decode(html.match(/<title>(.*?)<\/title>/)[1]).replace(/ - Ryan Ponce$/, '') : 'Home',
          });
        }

        await writeFile(fileURLToPath(new URL('llms.txt', dir)), list(copies));
      },
    },
  };
}

function toMarkdown(html, url) {
  const service = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
  const has = (node, name) => node.classList?.contains(name);
  const absolute = (path) => new URL(path, url).href;

  service.remove(['script', 'style', 'dialog', 'footer', 'button']);
  service.addRule('link', {
    filter: (node) => node.nodeName === 'A' && node.getAttribute('href') && !has(node, 'name'),
    replacement: (text, node) => (text.trim() ? `[${text.trim()}](${absolute(node.getAttribute('href'))})` : ''),
  });
  service.addRule('image', {
    filter: 'img',
    replacement: (_, node) => (node.getAttribute('alt') ? `![${node.getAttribute('alt')}](${absolute(node.getAttribute('src'))})` : ''),
  });
  service.addRule('job', {
    filter: (node) => has(node, 'timeline') || has(node.parentNode, 'timeline'),
    replacement: (text) => `\n\n${text.trim()}\n\n`,
  });
  service.addRule('years', { filter: (node) => has(node, 'years'), replacement: (text) => `\n\n${text}\n\n` });

  service.addRule('date in link', {
    filter: (node) => node.nodeName === 'TIME' && Boolean(node.closest?.('a') ?? node.parentNode.nodeName === 'A'),
    replacement: (text) => ` (${text})`,
  });
  service.addRule('chrome', {
    filter: (node) => ['name', 'avatar', 'stops', 'strip', 'steps'].some((name) => has(node, name)),
    replacement: () => '',
  });

  return service
    .turndown(html)
    .replace(/^(\s*-) +/gm, '$1 ')
    .replace(/[ \t]+$/gm, '')
    .replace(/ {2,}\(/g, ' (')
    .replace(/^ +(?=\[|!)/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function list(pages) {
  const line = ({ title, url }) => `- [${title}](${url})`;
  const inFolder = (name) => pages.filter(({ folder }) => folder.startsWith(name) && folder !== name).map(line);
  const top = pages
    .filter(({ folder }) => folder.split('/').length <= 2)
    .sort((a, b) => a.folder.length - b.folder.length)
    .map(line);

  return `# Ryan Ponce

> Software engineer in Orange County, California. Works at Stripe via OpenRouter, on the Enterprise team.

Every page has a Markdown copy: add \`index.md\` to its address.

## Pages

${top.join('\n')}

## Posts

${inFolder('posts/').join('\n')}

## Photos

${inFolder('photos/').join('\n') || '- See the Photos page'}

## Contact

- Email: ryan@ponce.la
- [LinkedIn](https://www.linkedin.com/in/ryan-ponce/)
- [GitHub](https://github.com/ryanponce)
- [X](https://x.com/pooooooooooonce)
`;
}

function decode(text) {
  return text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}
