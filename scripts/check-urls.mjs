// Guards the URL contract: every post must have a page at /posts/<slug>/,
// and the paths the old Hugo site published must still resolve.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const CORE = ['/index.html', '/posts/index.html', '/index.xml', '/robots.txt', '/404.html'];

const entries = await readdir('src/content/posts', { withFileTypes: true });
const posts = [];
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const source = await readFile(join('src/content/posts', entry.name, 'index.md'), 'utf8');
  const slug = source.match(/^slug:\s*(\S+)$/m)?.[1];
  if (slug) posts.push(`/posts/${slug}/index.html`);
}

const expected = [...CORE, ...posts];
let failed = 0;

for (const url of expected) {
  try {
    await stat(join('dist', url));
    console.log(`ok   ${url}`);
  } catch {
    console.error(`MISS ${url}`);
    failed += 1;
  }
}

if (failed) {
  console.error(`\n${failed} expected URL(s) missing from dist/.`);
  process.exit(1);
}
console.log(`\nAll ${expected.length} expected URLs present (${posts.length} posts).`);
