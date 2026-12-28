# ryanponce.com

A static site built with [Astro](https://astro.build). The only JavaScript is a few small scripts for
swiping photos, full screen and page transitions.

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

## Post a few photos from one moment

Make a folder in `src/content/photos/` with two to eight photos and an `index.md`. They become one entry with one
caption, to swipe through. For more than eight, post a trip instead.

```md
---
date: 2026-12-25
photos:
  - src: ./dinner.jpg
    alt: Ryan and Sandy in the kitchen
  - src: ./ham.jpg
    alt: Glazed ham with pineapple
---

One caption for all of them.
```

## Motion

It's all at the end of `src/styles.css`: one easing curve, nothing longer than 280ms, and off for people who ask their
device for less motion. `src/components/Motion.astro` picks which photo carries over between pages.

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
