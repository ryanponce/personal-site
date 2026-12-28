import { getCollection, type CollectionEntry } from 'astro:content';

const newestFirst = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

export const getPosts = async () => (await getCollection('posts')).sort(newestFirst);
export const getPhotos = async () => (await getCollection('photos')).sort(newestFirst);

/** Every photo in an entry, whether it has one or a few. */
export const photosIn = (entry: CollectionEntry<'photos'>) =>
  entry.data.photos ?? [{ src: entry.data.photo!, alt: postLabel(entry) }];

/**
 * The latest photos: one from each entry first, then more from each until there are enough.
 * The rest of those entries come along hidden, so opening one still shows all of it.
 */
export function latest(entries: CollectionEntry<'photos'>[], count: number) {
  const all = entries.slice(0, count).flatMap((entry) => photosIn(entry).map((photo, turn) => ({ ...photo, entry: entry.id, turn })));
  const shown = new Set([...all].sort((a, b) => a.turn - b.turn).slice(0, count));
  return all.map((photo) => ({ ...photo, hidden: !shown.has(photo) }));
}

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
