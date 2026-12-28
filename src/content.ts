import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

const newestFirst = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

export const getPosts = async () => (await getCollection('posts')).sort(newestFirst);
export const getPhotos = async () => (await getCollection('photos')).sort(newestFirst);

/** Every photo in an entry, whether it has one or a few. */
export const photosIn = (entry: CollectionEntry<'photos'>) =>
  entry.data.photos ?? [{ src: entry.data.photo!, alt: postLabel(entry) }];

const files = import.meta.glob<ImageMetadata>('./content/posts/*/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

/** Posts with a cover, each with its photos in the order they appear. */
export async function getSets() {
  return (await getPosts()).flatMap((post) => {
    const { cover } = post.data;
    if (!cover) return [];
    const inText = [...(post.body ?? '').matchAll(/!\[[^\]]*\]\(\.\/([^)\s]+)\)/g)]
      .map(([, name]) => files[`./content/posts/${post.id}/${name}`])
      .filter((file) => file !== undefined);
    return [{ post, photos: [cover, ...inText.filter((file) => file.src !== cover.src)] }];
  });
}

/** A few photos spread evenly through a set, so a preview shows some variety. */
export const sample = <T>(items: T[], count: number) =>
  items.length <= count
    ? items
    : Array.from({ length: count }, (_, i) => items[Math.floor((i * items.length) / count)]!);

/** A post's or photo's title, or its text when it has none. Long text is cut to the first sentence. */
export function postLabel(post: CollectionEntry<'posts'> | CollectionEntry<'photos'>) {
  if (post.data.title) return post.data.title;
  const text = (post.body ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const sentence = text.length > 80 && text.match(/^.{10,79}?[.!?](?= )/)?.[0];
  if (sentence) return sentence;
  return text.length > 80 ? `${text.slice(0, 79).trimEnd()}…` : text || (post.collection === 'photos' ? 'Photo' : 'Note');
}

export const longDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
