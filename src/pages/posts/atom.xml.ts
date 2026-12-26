import type { APIContext } from 'astro';
import { getPosts, postLabel } from '../../content';

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export async function GET({ site }: APIContext) {
  const posts = await getPosts();
  const entries = posts.map((post) => {
    const url = new URL(`/posts/${post.id}/`, site);
    const date = post.data.date.toISOString();
    return `<entry><title>${escape(postLabel(post))}</title><link href="${url}"/><id>${url}</id><published>${date}</published><updated>${date}</updated><content type="html">${escape(post.rendered?.html.replace(/<img[^>]*>/g, '') ?? '')}</content></entry>`;
  });
  const updated = (posts[0]?.data.date ?? new Date(0)).toISOString();
  return new Response(
    `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"><title>Ryan Ponce</title><link href="${site}"/><link rel="self" href="${new URL('/posts/atom.xml', site)}"/><id>${new URL('/posts/atom.xml', site)}</id><updated>${updated}</updated><author><name>Ryan Ponce</name></author>${entries.join('')}</feed>`,
    { headers: { 'Content-Type': 'application/atom+xml' } },
  );
}
