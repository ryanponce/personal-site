import { defineCollection, reference } from 'astro:content';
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

// One-off photos that don't belong to a trip.
const photos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/photos' }),
  schema: ({ image }) =>
    z.object({
      // Optional: the text under the photo is the caption.
      title: z.string().optional(),
      date: z.coerce.date(),
      photo: image(),
      // The post this photo is shown in, if any. Keeps it out of the stream.
      set: reference('posts').optional(),
    }),
});

export const collections = { posts, photos };
