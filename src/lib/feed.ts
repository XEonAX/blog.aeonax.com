import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from './site';

export async function buildFeed(context: APIContext) {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    xmlns: {
      dc: 'http://purl.org/dc/elements/1.1/',
      atom: 'http://www.w3.org/2005/Atom',
    },
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? post.data.subtitle ?? '',
      pubDate: post.data.pubDate,
      link: `/posts/${post.data.slug}/`,
      customData: `<dc:creator>${SITE.author}</dc:creator>`,
    })),
    customData: [
      '<language>en-us</language>',
      `<lastBuildDate>${new Date(Math.max(...posts.map((p) => p.data.pubDate.valueOf()))).toUTCString()}</lastBuildDate>`,
      `<atom:link href="${new URL('/index.xml', context.site ?? SITE.url).href}" rel="self" type="application/rss+xml" />`,
    ].join(''),
  });
}
