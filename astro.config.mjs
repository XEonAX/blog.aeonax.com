import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { rehypeFigure } from './src/lib/rehype-figure.mjs';
import { rehypeVideo } from './src/lib/rehype-video.mjs';
import { rehypeLinkCard } from './src/lib/rehype-link-card.mjs';

export default defineConfig({
  site: 'https://blog.aeonax.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeFigure, rehypeVideo, rehypeLinkCard],
    }),
  },
  integrations: [sitemap()],
});
