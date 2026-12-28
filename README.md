# ryanponce.com

A static site built with [Astro](https://astro.build). The only JavaScript is three small scripts,
for swiping photos, opening them full screen and bringing them into focus as they load.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the site to dist/
npm run check    # type check
```

## Where photos live

Photos are in Cloudflare R2, not in this repo. Cloudflare resizes them for each screen at `img.ryanponce.com`.

To add one:

1. `node scripts/photo.mjs ~/IMG_1234.jpg photos/beach-day/waves`. It turns the photo upright, removes its location and other
   hidden data, and saves a clean copy in `inbox/`. It also adds the photo's size and a tiny blurred copy to `src/photos.json`.
   The name starts with `photos/` or `posts/`, in lowercase letters, numbers and hyphens.
2. Push what's in `inbox/` to the `photo-inbox` branch. A workflow there copies it to R2 through a small Worker,
   `ryanponce-photo-uploader`, which never overwrites a photo and refuses any that still carry hidden data.
3. Use its address, like `https://img.ryanponce.com/photos/beach-day/waves.jpg`.

To replace a photo, give the new one a new name. Browsers keep the old one for a year.

## Post a trip

Add `src/content/posts/my-trip/index.md`:

```md
---
title: Honeymoon
date: 2020-01-15
cover: https://img.ryanponce.com/posts/honeymoon/westin-pool.jpg
---

Sandy and I went to Maui, Hawaii for our honeymoon.

![Ryan giving a shaka underwater](https://img.ryanponce.com/posts/honeymoon/shaka.jpg)

These two sit side by side.

![Ryan snorkeling](https://img.ryanponce.com/posts/honeymoon/ryan-snorkeling.jpg)
![Coral](https://img.ryanponce.com/posts/honeymoon/coral.jpg)
```

- The `cover` is the first photo, under the title. Photos in the post open full screen.
- A photo on its own is full width. Photos on neighbouring lines share a row, so two or three work well.

## Post one photo

Add `src/content/photos/sunset.md`:

```md
---
date: 2026-12-26
photo: https://img.ryanponce.com/photos/sunset.jpg
---

The caption goes here.
```

It shows on the Photos page, newest first, and on the home page while it's one of the latest three. Tapping a photo always
opens it full screen. Posts and photos stay separate, so a trip with a story goes in Posts.

## Post a few photos from one moment

Add `src/content/photos/beach-day.md` with two to eight photos. They become one entry with one caption, to swipe through.
For more than eight, post a trip instead.

```md
---
date: 2026-12-25
photos:
  - src: https://img.ryanponce.com/photos/christmas-2026/dinner.jpg
    alt: Ryan and Sandy in the kitchen
  - src: https://img.ryanponce.com/photos/christmas-2026/ham.jpg
    alt: Glazed ham with pineapple
---

One caption for all of them.
```

## Motion

It's all at the end of `src/styles.css`: one easing curve, nothing longer than 280ms, and off for people who ask their
device for less motion.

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
