import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  // Either `my-post.md`, or `my-trip/index.md` with its photos in the same folder.
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      // Leave the title out and the post becomes a short note.
      title: z.string().optional(),
      date: z.coerce.date(),
      // A cover turns the post into a photo set: wide photos, and a spot on /photos/.
      cover: image().optional(),
    }),
});

// One-off photos that don't belong to a trip: one photo, or a few from the same moment.
const photos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/photos' }),
  schema: ({ image }) =>
    z
      .object({
        // Optional: the text under the photo is the caption.
        title: z.string().optional(),
        date: z.coerce.date(),
        photo: image().optional(),
        // Two to eight photos to swipe through. More than that reads better as a post with a cover.
        photos: z.array(z.object({ src: image(), alt: z.string() })).min(2).max(8).optional(),
      })
      .refine(({ photo, photos }) => !photo !== !photos, 'Use either `photo` or `photos`.'),
});

export const collections = { posts, photos };
