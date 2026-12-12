// Fails the build if an internal link or image points at something that was
// never written to dist/. Catches renamed posts, moved images and typos in
// relative paths — the mistakes that are invisible until a reader clicks.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, posix } from 'node:path';

const DIST = 'dist';
const failures = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const exists = async (file) => {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
};

const toFile = (urlPath) => join(DIST, decodeURIComponent(urlPath));

async function resolveTarget(urlPath) {
  const clean = urlPath.replace(/[?#].*$/, '');
  if (clean.endsWith('/')) return (await exists(toFile(clean + 'index.html'))) ? clean + 'index.html' : null;
  if (await exists(toFile(clean))) return clean;
  if (await exists(toFile(clean + '/index.html'))) return clean + '/index.html';
  if (await exists(toFile(clean + '.html'))) return clean + '.html';
  return null;
}

const files = await walk(DIST);
const pages = files.filter((file) => file.endsWith('.html'));
const idsByPage = new Map();

for (const page of pages) {
  const html = await readFile(page, 'utf8');
  idsByPage.set(page, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
}

for (const page of pages) {
  const html = await readFile(page, 'utf8');
  const pagePath = '/' + posix.normalize(page.slice(DIST.length + 1));
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const href = match[1];
    if (!href || href.startsWith('http') || href.startsWith('//') || href.startsWith('mailto:') || href.startsWith('data:')) continue;
    if (href.startsWith('#')) continue;

    const [pathPart, hash] = href.split('#');
    const target = pathPart.startsWith('/')
      ? await resolveTarget(pathPart)
      : pathPart
        ? await resolveTarget('/' + posix.join(posix.dirname(pagePath), pathPart))
        : pagePath;
    if (!target) {
      failures.push(`${pagePath} -> ${href}`);
      continue;
    }
    if (hash) {
      const ids = idsByPage.get(join(DIST, target.replace(/^\//, '')));
      if (ids && !ids.has(decodeURIComponent(hash))) failures.push(`${pagePath} -> ${href} (missing anchor)`);
    }
  }
}

if (failures.length) {
  console.error(`Broken internal links (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`Internal links OK across ${pages.length} pages.`);
