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
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? post.data.subtitle ?? '',
      pubDate: post.data.pubDate,
      link: `/posts/${post.data.slug}/`,
      customData: `<dc:creator>${SITE.author}</dc:creator>`,
    })),
    customData: '<language>en-us</language>',
  });
}
