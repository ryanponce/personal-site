# ryanponce.com

A static site built with [Astro](https://astro.build). No JavaScript is sent to the browser.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the site to dist/
npm run check    # type check
```

## Post a trip

Make a folder in `src/content/posts/`, put the photos in it, and add an `index.md`:

```md
---
title: Honeymoon
date: 2020-01-15
cover: ./westin-pool.jpg
---

Sandy and I went to Maui, Hawaii for our honeymoon.

![Ryan giving a shaka underwater](./shaka.jpg)

These two sit side by side.

![Ryan snorkeling](./ryan-snorkeling.jpg)
![Coral](./coral.jpg)
```

- The `cover` opens the post and puts it on the Photos page.
- A photo on its own is full width. Photos on neighbouring lines share a row, so two or three work well.
- Use the full-size files. Smaller versions are made for you.

## Post one photo

Put two files in `src/content/photos/`: `sunset.jpg`, and `sunset.md`:

```md
---
date: 2026-12-26
photo: ./sunset.jpg
---

The caption goes here.
```

The Photos page is one feed of single photos and trips, newest first. New photos also show first in the strip on the
home page, and each one has its own page at `/photos/sunset/`.

## Write a post or a short note

Add a Markdown file to `src/content/posts/`. Leave out `title` for a short note.

```md
---
date: 2026-12-26
---

Moving my photos here so I can get off Instagram.
```

## Change the home page or About page

Edit `src/pages/index.astro` or `src/pages/about-me.astro`. Company logos live in `public/logos/`.

## Deploy

GitHub Actions builds the site and sends `dist/` to Cloudflare Pages on every push to `master`.
Pull requests get a preview link.

## Copies for AI agents

The build writes a Markdown copy of every page next to it, such as `/about-me/index.md`, and lists them in `/llms.txt`. They are made from the finished pages by `integrations/markdown.mjs`, so there is nothing to update by hand.
