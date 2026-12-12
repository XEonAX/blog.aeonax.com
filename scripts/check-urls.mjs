// URLs that were public on the old Hugo site. They must keep working:
// inbound links, RSS readers and search results point at these paths.
import { stat } from 'node:fs/promises';
import { join } from 'node:path';

const LEGACY_URLS = [
  '/index.html',
  '/posts/index.html',
  '/posts/anxracers-2-year-journey/index.html',
  '/posts/helloworld/index.html',
  '/posts/attempts-at-machine-learning/index.html',
  '/index.xml',
  '/robots.txt',
  '/404.html',
];

let failed = 0;
for (const url of LEGACY_URLS) {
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
console.log(`\nAll ${LEGACY_URLS.length} expected URLs present.`);
