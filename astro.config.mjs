import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { rehypeFigure } from './src/lib/rehype-figure.mjs';
import { rehypeVideo } from './src/lib/rehype-video.mjs';
import { rehypeLinkCard } from './src/lib/rehype-link-card.mjs';

const SITE_URL = 'https://blog.aeonax.com';

// lastmod must be the post's own revision date, not the build time — a sitemap
// that claims every URL changed on every deploy teaches crawlers to ignore it.
function postLastMod() {
  const dates = new Map();
  for (const entry of readdirSync('src/content/posts', { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const source = readFileSync(`src/content/posts/${entry.name}/index.md`, 'utf8');
    const slug = source.match(/^slug:\s*(\S+)/m)?.[1];
    const stamp =
      source.match(/^updated:\s*(\S+)/m)?.[1] ?? source.match(/^pubDate:\s*(\S+)/m)?.[1];
    if (slug && stamp) dates.set(`${SITE_URL}/posts/${slug}/`, new Date(stamp));
  }
  return dates;
}

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeFigure, rehypeVideo, rehypeLinkCard],
    }),
  },
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = postLastMod().get(item.url);
        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      },
    }),
  ],
});
