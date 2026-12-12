// Builds a link card from a URL's Open Graph / Twitter card metadata.
//
//   pnpm link-card <url> --slug <post> --name <file-base>
//                      [--image <local-image>] [--title ...] [--description ...] [--site ...]
//                      [--force]
//
// Fetching is the happy path. When a page has no usable preview data — missing
// og:image, boilerplate description, a 90-character title — the flags let the
// card be written by hand instead. Curated entries are kept: re-running without
// --force skips URLs that already exist in previews.json.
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
const has = (name) => args.includes(`--${name}`);

const slug = flag('slug');
const name = flag('name');
const localImage = flag('image');

if (!url || !slug || !name) {
  console.error('usage: node scripts/fetch-preview.mjs <url> --slug <post> --name <base> [--image f] [--title t] [--description d] [--site s] [--force]');
  process.exit(1);
}

const dataPath = 'src/data/previews.json';
let data = {};
try {
  data = JSON.parse(await readFile(dataPath, 'utf8'));
} catch {}

if (data[url] && !has('force')) {
  console.log(`kept   ${url} (already curated; pass --force to refetch)`);
  process.exit(0);
}

const response = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' });
if (!response.ok) console.warn(`warn: ${url} returned ${response.status}`);

const doc = parse(await response.text());
const meta = (prop) =>
  doc.querySelector(`meta[property="${prop}"], meta[name="${prop}"]`)?.getAttribute('content') ?? '';
const first = (...values) => values.find((value) => value && value.trim()) ?? '';
const clean = (value) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Twitter card fields are usually written for previews; Open Graph fields are
// often assembled from page chrome (Freesound's og:title appends the uploader
// and its og:description is the site tagline).
const fetchedTitle = clean(first(meta('twitter:title'), meta('og:title'), doc.querySelector('title')?.text)) || url;
const fetchedDescription = clean(
  first(meta('twitter:description'), meta('og:description'), meta('description')),
);
const fetchedSite = clean(meta('og:site_name'));
const ogImage = meta('og:image') || meta('twitter:image');

const title = flag('title') ?? fetchedTitle;
const description = flag('description') ?? fetchedDescription;
const site = flag('site') ?? fetchedSite;

let imageFile = null;
if (localImage) {
  imageFile = `card-${name}${extname(localImage) || '.png'}`;
  await mkdir(join('src/content/posts', slug, 'images'), { recursive: true });
  await copyFile(localImage, join('src/content/posts', slug, 'images', imageFile));
} else if (ogImage) {
  const img = await fetch(ogImage, { headers: { 'user-agent': UA } });
  if (img.ok) {
    const type = img.headers.get('content-type') ?? '';
    const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
    imageFile = `card-${name}.${ext}`;
    await mkdir(join('src/content/posts', slug, 'images'), { recursive: true });
    await writeFile(join('src/content/posts', slug, 'images', imageFile), Buffer.from(await img.arrayBuffer()));
  } else {
    console.warn(`warn: preview image ${ogImage} returned ${img.status} — pass --image`);
  }
}

const entry = {
  title,
  description,
  domain: new URL(url).hostname.replace(/^www\./, ''),
  ...(site && site.toLowerCase() !== title.toLowerCase() ? { site } : {}),
  ...(imageFile ? { image: imageFile } : {}),
};
data[url] = entry;
await mkdir('src/data', { recursive: true });
await writeFile(dataPath, JSON.stringify(data, null, 2) + '\n');

// Flag what a reader would notice, so it can be written by hand instead.
const doubts = [];
if (!description) doubts.push('no description — pass --description');
if (description.length > 200) doubts.push('description is long — pass a shorter --description');
if (title.length > 80) doubts.push('title is long — pass a shorter --title');
if (!imageFile) doubts.push('no image — pass --image');

console.log(`${imageFile ? 'image ' + imageFile : 'no image'}  ${title.slice(0, 60)}`);
for (const doubt of doubts) console.warn(`  needs a hand: ${doubt}`);
