import list from './photos.json' with { type: 'json' };

/**
 * Photos live in Cloudflare R2, at img.ryanponce.com. photos.json lists each one with its width, its height
 * and a tiny blurred copy, so pages can leave the right space and show soft colors before the photo arrives.
 *
 * @typedef {{ key: string, width: number, height: number }} Photo
 */
const HOST = 'https://img.ryanponce.com/';
const photos = /** @type {Record<string, [width: number, height: number, blur: string]>} */ (/** @type {unknown} */ (list));

/** Looks up a photo by its full address. @param {string} url @returns {Photo} */
export function findPhoto(url) {
  const key = url.startsWith(HOST) ? url.slice(HOST.length) : '';
  const photo = photos[key];
  if (!photo) throw new Error(`${url} is not in src/photos.json`);
  return { key, width: photo[0], height: photo[1] };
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
    style: `background:url(${photoUrl(photo, 'width=40,blur=5,quality=50,format=auto')}) center/cover`,
  };
}
