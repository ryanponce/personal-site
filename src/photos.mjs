import sizes from './photos.json' with { type: 'json' };

/**
 * Photos live in Cloudflare R2, at img.ryanponce.com. photos.json lists each one with its width and height,
 * so pages can leave the right space for it without downloading it during a build.
 *
 * @typedef {{ key: string, width: number, height: number }} Photo
 */
const HOST = 'https://img.ryanponce.com/';

/** Looks up a photo by its full address. @param {string} url @returns {Photo} */
export function findPhoto(url) {
  const key = url.startsWith(HOST) ? url.slice(HOST.length) : '';
  const size = /** @type {Record<string, number[]>} */ (sizes)[key];
  if (!size) throw new Error(`${url} is not in src/photos.json`);
  return { key, width: size[0], height: size[1] };
}

/** Cloudflare resizes on the way out, and sends the original if it ever can't. @param {Photo} photo @param {string} options */
export const photoUrl = ({ key }, options) => `${HOST}cdn-cgi/image/${options},onerror=redirect/${key}`;

/**
 * The attributes for a photo in several sizes. The browser picks the smallest one that is sharp enough.
 * @param {Photo} photo @param {number[]} [widths] @param {number} [quality]
 */
export function photoAttributes(photo, widths = [240, 360, 480, 640, 800, 1240, 1600, 2400], quality = 80) {
  const at = (/** @type {number} */ width) => photoUrl(photo, `width=${width},quality=${quality},format=auto`);
  const fits = [...new Set([...widths.filter((width) => width < photo.width), Math.min(photo.width, Math.max(...widths))])];
  return {
    src: at(fits.at(-1) ?? photo.width),
    srcset: fits.map((width) => `${at(width)} ${width}w`).join(', '),
    width: photo.width,
    height: photo.height,
  };
}
