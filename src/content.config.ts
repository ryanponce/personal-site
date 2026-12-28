import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { findPhoto } from './photos.mjs';

/** A photo's address, such as https://img.ryanponce.com/photos/sunset.jpg. */
const photo = z.string().transform(findPhoto);

const posts = defineCollection({
  // Either `my-post.md`, or `my-trip/index.md` for a trip.
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    // Leave the title out and the post becomes a short note.
    title: z.string().optional(),
    date: z.coerce.date(),
    // For Google and shared links. Without one, it's the start of the post.
    description: z.string().max(160).optional(),
    // The first photo in a photo post. Its photos also open full screen.
    cover: photo.optional(),
  }),
});

// One-off photos that don't belong to a trip: one photo, or a few from the same moment.
const photos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/photos' }),
  schema: z
    .object({
      // Optional: the text under the photo is the caption.
      title: z.string().optional(),
      date: z.coerce.date(),
      photo: photo.optional(),
      // Two to eight photos to swipe through. More than that reads better as a post with a cover.
      photos: z.array(z.object({ src: photo, alt: z.string() })).min(2).max(8).optional(),
    })
    .refine(({ photo, photos }) => !photo !== !photos, 'Use either `photo` or `photos`.'),
});

export const collections = { posts, photos };
