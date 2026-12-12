// Converts a saved LinkedIn article page into a post bundle.
//
//   node scripts/import-article.mjs /path/to/page.html --slug my-post
//
// Writes src/content/posts/<slug>/index.md plus its images, downloads the
// cover, and turns LinkedIn's video embeds back into plain YouTube links.
// The output is a draft: read it, fix captions and the description, build.
import { parse } from 'node-html-parser';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

const args = process.argv.slice(2);
const input = args.find((arg) => !arg.startsWith('--'));
const flag = (name, fallback = null) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

if (!input) {
  console.error('usage: node scripts/import-article.mjs <file.html|url> [--slug slug] [--subtitle text] [--out dir]');
  process.exit(1);
}

const outRoot = flag('out', 'src/content/posts');
// LinkedIn's subtitle does not survive into the saved page HTML, so it has to
// be passed by hand: the one-line summary shown in the post list
const subtitle = flag('subtitle');

async function listPosts() {
  const { readdir } = await import('node:fs/promises');
  const entries = await readdir(outRoot, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}
const html = input.startsWith('http')
  ? await fetch(input, { headers: { 'user-agent': UA } }).then((r) => r.text())
  : await readFile(input, 'utf8');

const doc = parse(html);
const pick = (selector, attr = null) => {
  const node = doc.querySelector(selector);
  return node ? (attr ? node.getAttribute(attr) : node.text) : null;
};

// LinkedIn slugs end in an author handle and a hash; pass the published slug
// explicitly rather than guessing at it.
const slug = flag('slug');
if (!slug) {
  console.error('--slug is required (the URL slug this post should live at)');
  process.exit(1);
}

const canonical = pick('link[rel="canonical"]', 'href') ?? '';
const title = (pick('h1') ?? pick('meta[property="og:title"]', 'content') ?? pick('title') ?? slug)
  .replace(/\s+/g, ' ')
  .trim();

const dateIso =
  html.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1] ?? null;

function toKolkata(iso) {
  if (!iso) return new Date().toISOString().replace('Z', '+00:00');
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type) => parts.find((part) => part.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}+05:30`;
}

// LinkedIn has two article layouts. The old one is a single div with direct
// block children; the new one wraps every block in its own div inside a plain
// container, tagged with data-test-id.
function findBody() {
  const legacy = doc.querySelector('.reader-article-content');
  if (legacy) return { root: legacy, legacy: true };

  const article = doc.querySelector('article') ?? doc;
  let best = null;
  let bestCount = 0;
  for (const div of article.querySelectorAll('div')) {
    const count = div.querySelectorAll('.article-main__content').length;
    if (count > bestCount) {
      best = div;
      bestCount = count;
    }
  }
  if (!best) return null;
  return { root: best, legacy: false };
}

const body = findBody();
if (!body) {
  console.error('Could not find the article body in that file.');
  process.exit(1);
}

const dir = join(outRoot, slug);
const imageDir = join(dir, 'images');
await mkdir(imageDir, { recursive: true });

// LinkedIn embeds are either YouTube videos or rich link cards. The embed page
// is the only place that still knows which, so resolve once and cache.
const embedCache = new Map();
async function resolveEmbed(articleId) {
  if (embedCache.has(articleId)) return embedCache.get(articleId);
  const page = await fetch(
    `https://www.linkedin.com/embeds/publishingEmbed.html?articleId=${articleId}`,
    { headers: { 'user-agent': UA } },
  ).then((r) => r.text());
  const youtube =
    page.match(/youtube\.com%2Fembed%2F([\w-]+)/)?.[1] ??
    page.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/)?.[1] ??
    null;
  const hrefs = [...page.matchAll(/href="([^"]+)"/g)]
    .map((match) => match[1].replace(/&amp;/g, '&'))
    .filter((href) => /^https?:\/\//.test(href));
  const link = youtube
    ? null
    : (hrefs.find((href) => !/(linkedin|licdn)\.com/.test(href)) ?? null);
  const pulse = hrefs.find((href) => /linkedin\.com\/pulse\//.test(href)) ?? null;
  const info = { youtube, link, pulse };
  embedCache.set(articleId, info);
  return info;
}

let imageCount = 0;
const needsAlt = [];
async function downloadTo(url, targetDir, base) {
  const response = await fetch(url, {
    headers: { 'user-agent': UA, referer: 'https://www.linkedin.com/' },
  });
  if (!response.ok) throw new Error(`image ${response.status}: ${url.slice(0, 90)}...`);
  const type = response.headers.get('content-type') ?? '';
  const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
  const name = `${base}.${ext}`;
  await writeFile(join(targetDir, name), Buffer.from(await response.arrayBuffer()));
  return name;
}

const download = (url, base) => downloadTo(url, imageDir, base);

const isGenericAlt = (alt) => !alt || /^(article content|figure|image|no alt text)/i.test(alt);

function inline(node) {
  return node.childNodes
    .map((child) => {
      if (child.nodeType === 3) return child.rawText.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
      if (child.nodeType !== 1) return '';
      const tag = child.tagName?.toLowerCase();
      if (tag === 'br') return '  \n';
      if (tag === 'strong' || tag === 'b') return `**${inline(child).trim()}**`;
      if (tag === 'em' || tag === 'i') return `*${inline(child).trim()}*`;
      if (tag === 'code') return `\`${child.text}\``;
      if (tag === 'a') {
        const href = child.getAttribute('href') ?? '';
        const label = inline(child).trim() || href;
        return href && !href.includes('linkedin.com/redir') ? `[${label}](${href})` : label;
      }
      return inline(child);
    })
    .join('');
}

function captionOf(img) {
  let node = img.parentNode;
  for (let depth = 0; depth < 4 && node; depth += 1, node = node.parentNode) {
    const caption = node.querySelector?.('figcaption');
    if (caption) return caption.text.replace(/\s+/g, ' ').trim();
  }
  return '';
}

const srcOf = (img) =>
  img.getAttribute('data-li-src') ?? img.getAttribute('data-delayed-url') ?? img.getAttribute('src');

async function imageBlock(img) {
  const url = srcOf(img);
  if (!url || url.startsWith('data:')) return null;
  const alt = (img.getAttribute('alt') ?? '').trim();
  imageCount += 1;
  const base = `${String(imageCount).padStart(2, '0')}-${(isGenericAlt(alt) ? 'image' : alt)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)}`;
  const name = await download(url, base);
  if (isGenericAlt(alt)) needsAlt.push(name);
  const caption = captionOf(img).replace(/"/g, "'");
  const title = caption ? ` "${caption}"` : '';
  return `![${isGenericAlt(alt) ? '' : alt.replace(/"/g, "'")}](./images/${name}${title})`;
}

async function embedBlock(iframe) {
  const src = iframe.getAttribute('data-li-src') ?? iframe.getAttribute('src') ?? '';
  const articleId = src.match(/articleId=(\d+)/)?.[1];
  if (!articleId) return null;
  const label = (iframe.getAttribute('title') ?? '').trim().replace(/[[\]]/g, '');
  const { youtube, link, pulse } = await resolveEmbed(articleId);
  if (pulse) {
    // a LinkedIn article whose slug starts with one of ours is that post
    const pulseSlug = pulse.split('/pulse/')[1].split('/')[0];
    const known = (await listPosts())
      .filter((dir) => pulseSlug.startsWith(dir))
      .sort((a, b) => b.length - a.length)[0];
    if (known) return `[${label || known}](/posts/${known}/)`;
    // an article we have not ported: drop the card rather than linking to LinkedIn
    console.warn(`dropped LinkedIn article embed: ${pulse}`);
    return null;
  }
  if (youtube) {
    const url = `https://www.youtube.com/watch?v=${youtube}`;
    return label ? `[${label}](${url})` : url;
  }
  if (link) return label ? `[${label}](${link})` : link;
  console.warn(`unresolved embed ${articleId} ("${label}")`);
  return null;
}

async function block(node) {
  const tag = node.tagName?.toLowerCase();
  const cls = node.getAttribute('class') ?? '';
  const testId = node.getAttribute('data-test-id') ?? '';

  if (tag === 'div' && (cls.includes('pulse-publishing-embed-block') || testId === 'publishing-embed-block')) {
    const iframe = node.querySelector('iframe');
    return iframe ? embedBlock(iframe) : null;
  }

  if (tag === 'div' && (cls.includes('slate-resizable-image-embed') || testId === 'publishing-image-block')) {
    const img = node.querySelector('img');
    return img ? imageBlock(img) : null;
  }

  if (tag === 'div' && cls.includes('article-main__content')) {
    const parts = [];
    for (const child of node.childNodes) {
      if (child.nodeType !== 1) continue;
      const text = inline(child).trim();
      const childTag = child.tagName?.toLowerCase();
      if (childTag === 'ul' || childTag === 'ol') {
        const items = child.querySelectorAll(':scope > li').map((li, index) =>
          `${childTag === 'ol' ? `${index + 1}.` : '-'} ${inline(li).trim()}`,
        );
        if (items.length) parts.push(items.join('\n'));
      } else if (childTag === 'h2' || childTag === 'h3' || childTag === 'h4') {
        parts.push(`${'#'.repeat(Number(childTag[1]))} ${text}`);
      } else if (text) {
        parts.push(text);
      }
    }
    return parts.length ? parts.join('\n\n') : null;
  }

  if (tag === 'figure') {
    const img = node.querySelector('img');
    return img ? imageBlock(img) : null;
  }

  if (tag === 'iframe') return embedBlock(node);

  if (tag === 'p') {
    const text = inline(node).trim();
    return text || null;
  }

  if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
    return `${'#'.repeat(Number(tag[1]))} ${node.text.replace(/\s+/g, ' ').trim()}`;
  }

  if (tag === 'ul' || tag === 'ol') {
    const items = node.querySelectorAll(':scope > li').map((li, index) =>
      `${tag === 'ol' ? `${index + 1}.` : '-'} ${inline(li).trim()}`,
    );
    return items.length ? items.join('\n') : null;
  }

  if (tag === 'blockquote') {
    const text = inline(node).trim().replace(/\n/g, '\n> ');
    return text ? `> ${text}` : null;
  }

  if (tag === 'hr') return '* * *';

  return null;
}

const blocks = [];
for (const node of body.root.childNodes) {
  if (node.nodeType !== 1) continue;
  const rendered = await block(node);
  if (rendered) blocks.push(rendered);
}

const coverUrl = pick('meta[property="og:image"]', 'content') ??
  doc.querySelector('header figure img, .reader-cover-image__wrapper-right-rail-layout img')
    ?.getAttribute('src') ??
  doc.querySelector('.cover-img img')?.getAttribute('src');
let coverLine = '';
let coverAlt = '';
if (coverUrl && !coverUrl.startsWith('data:')) {
  const name = await downloadTo(coverUrl, dir, 'cover');
  coverLine = `cover: ./${name}`;
  coverAlt = (
    doc.querySelector('.reader-cover-image__img, header figure img, .cover-img img')?.getAttribute('alt') ?? ''
  )
    .replace(/\s+/g, ' ')
    .trim();
}

const plain = blocks.find((value) => value && !value.startsWith('![') && !/^\[[^\]]*\]\(http/.test(value));
const description = flag(
  'description',
  (plain ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160),
);

const frontMatter = [
  '---',
  `title: ${title}`,
  ...(subtitle ? [`subtitle: ${subtitle}`] : [`description: ${description}`]),
  `slug: ${slug}`,
  `pubDate: ${toKolkata(dateIso)}`,
  ...(canonical ? [`source: ${canonical}`] : []),
  ...(coverLine ? [coverLine] : []),
  ...(coverLine && coverAlt ? [`coverAlt: ${coverAlt}`] : []),
  '---',
].join('\n');

await writeFile(join(dir, 'index.md'), `${frontMatter}\n\n${blocks.join('\n\n')}\n`, 'utf8');

if (needsAlt.length) {
  console.warn(`\n${needsAlt.length} image(s) had no usable alt at the source — write them:`);
  for (const name of needsAlt) console.warn(`  images/${name}`);
}

console.log(
  JSON.stringify(
    { slug, title, subtitle: subtitle ?? null, date: toKolkata(dateIso), images: imageCount, embeds: embedCache.size, blocks: blocks.length },
    null,
    2,
  ),
);
