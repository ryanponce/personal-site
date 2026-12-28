// Gets a photo ready for the site: node scripts/photo.mjs ~/IMG_1234.jpg photos/beach-day/waves
// Writes a clean copy to inbox/, and its size and blurred stand-in to src/photos.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

const LIST = new URL('../src/photos.json', import.meta.url);

/** A tiny copy that shows, stretched and soft, until the real photo arrives. */
export const blur = async (photo) => {
  const tiny = await sharp(photo).resize(20, 20, { fit: 'inside' }).blur(0.6).webp({ quality: 45, effort: 6 }).toBuffer();
  return tiny.toString('base64');
};

export async function list(key, photo) {
  const photos = JSON.parse(await readFile(LIST, 'utf8'));
  const { width, height } = await sharp(photo).metadata();
  photos[key] = [width, height, await blur(photo)];
  const lines = Object.keys(photos).sort().map((name) => `  ${JSON.stringify(name)}: ${JSON.stringify(photos[name])}`);
  await writeFile(LIST, `{\n${lines.join(',\n')}\n}\n`);
}

const [from, name] = process.argv.slice(2);
if (from && name) {
  if (!/^(photos|posts)\/[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)?$/.test(name)) throw new Error(`Not a good name: ${name}`);
  const key = `${name}.jpg`;
  if (JSON.parse(await readFile(LIST, 'utf8'))[key]) throw new Error(`${key} is taken. Give the new photo a new name.`);
  // Turns it upright and makes it sRGB. sharp leaves out location and all other hidden data unless asked to keep it.
  const clean = await sharp(from).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  const { exif, xmp, iptc } = await sharp(clean).metadata();
  if (exif || xmp || iptc) throw new Error('The clean copy still has hidden data in it');
  const file = new URL(`../inbox/${key}`, import.meta.url);
  await mkdir(dirname(file.pathname), { recursive: true });
  await writeFile(file, clean);
  await list(key, clean);
  console.log(`inbox/${key} is ready. Its address will be https://img.ryanponce.com/${key}`);
}
