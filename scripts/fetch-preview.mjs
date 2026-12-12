// Fetches a link's Open Graph card data and its image, so a post can show the
// link as a card instead of a bare URL.
//
//   node scripts/fetch-preview.mjs <url> --slug <post-folder> --name <file-base> [--image <local-file>]
//
// The image is copied into the post bundle, which means Astro optimises it like
// any other content image. Metadata lands in src/data/previews.json keyed by URL.
import { parse } from 'node-html-parser';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--'));
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? null : args[i + 1];
};

const slug = flag('slug');
const name = flag('name');
const localImage = flag('image');

if (!url || !slug || !name) {
  console.error('usage: node scripts/fetch-preview.mjs <url> --slug <post> --name <base> [--image <file>]');
  process.exit(1);
}

const imageDir = join('src/content/posts', slug, 'images');
await mkdir(imageDir, { recursive: true });

const response = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' });
if (!response.ok) console.warn(`warn: ${url} returned ${response.status}`);

const doc = parse(await response.text());
const meta = (prop) =>
  doc.querySelector(`meta[property="${prop}"], meta[name="${prop}"]`)?.getAttribute('content') ?? '';

// Twitter card fields are usually written for previews; Open Graph fields are
// often assembled from site boilerplate (Freesound's og:title appends the
// uploader, its og:description is the site tagline).
const first = (...values) => values.find((value) => value && value.trim()) ?? '';
const title = first(meta('twitter:title'), meta('og:title'), doc.querySelector('title')?.text) || url;
const description = first(meta('twitter:description'), meta('og:description'), meta('description'))
  .replace(/<[^>]*>/g, ' ')          // some sites embed markup in the attribute
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, 180)
  .replace(/\s+\S*$/, '');
const ogImage = meta('og:image') || meta('twitter:image');
const site = meta('og:site_name').trim();

let imageFile = null;
if (localImage) {
  imageFile = `card-${name}${extname(localImage) || '.png'}`;
  await copyFile(localImage, join(imageDir, imageFile));
} else if (ogImage) {
  const img = await fetch(ogImage, { headers: { 'user-agent': UA } });
  if (img.ok) {
    const type = img.headers.get('content-type') ?? '';
    const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
    imageFile = `card-${name}.${ext}`;
    await writeFile(join(imageDir, imageFile), Buffer.from(await img.arrayBuffer()));
  } else {
    console.warn(`warn: preview image ${ogImage} returned ${img.status}`);
  }
}

const dataPath = 'src/data/previews.json';
let data = {};
try {
  data = JSON.parse(await readFile(dataPath, 'utf8'));
} catch {}
data[url] = {
  title: title.replace(/\s+/g, ' ').trim(),
  description: description.slice(0, 200),
  domain: new URL(url).hostname.replace(/^www\./, ''),
  ...(site ? { site } : {}),
  image: imageFile,
};
await mkdir('src/data', { recursive: true });
await writeFile(dataPath, JSON.stringify(data, null, 2) + '\n');

console.log(`${imageFile ? 'image ' + imageFile : 'no image'}  ${title.slice(0, 60)}`);
