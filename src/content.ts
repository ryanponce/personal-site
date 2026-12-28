import { getCollection, type CollectionEntry } from 'astro:content';

const newestFirst = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

export const getPosts = async () => (await getCollection('posts')).sort(newestFirst);
export const getPhotos = async () => (await getCollection('photos')).sort(newestFirst);

/** Every photo in an entry, whether it has one or a few. */
export const photosIn = (entry: CollectionEntry<'photos'>) =>
  entry.data.photos ?? [{ src: entry.data.photo!, alt: postLabel(entry) }];

/** An entry's text without the Markdown. */
const plain = (entry: { body?: string }) =>
  (entry.body ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** What Google and shared links say about a post. */
export function describe(post: CollectionEntry<'posts'>) {
  const text = plain({ body: post.body?.replace(/<[^>]*>/g, '') });
  return post.data.description ?? (text.length > 155 ? `${text.slice(0, 154).replace(/\s+\S*$/, '')}…` : text || undefined);
}

/** What full screen needs to know about a photo: which entry it's from, and the words to show with it. */
export const about = (entry: CollectionEntry<'photos'>) => ({
  'data-entry': entry.id,
  'data-caption': [entry.data.title, plain(entry)].filter(Boolean).join('. '),
  'data-date': longDate(entry.data.date),
});

/** A post's or photo's title, or its text when it has none. Long text is cut to the first sentence. */
export function postLabel(post: CollectionEntry<'posts'> | CollectionEntry<'photos'>) {
  if (post.data.title) return post.data.title;
  const text = plain(post);
  const sentence = text.length > 80 && text.match(/^.{10,79}?[.!?](?= )/)?.[0];
  if (sentence) return sentence;
  return text.length > 80 ? `${text.slice(0, 79).trimEnd()}…` : text || (post.collection === 'photos' ? 'Photo' : 'Note');
}

export const longDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
