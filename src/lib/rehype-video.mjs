import { visit } from 'unist-util-visit';

const YOUTUBE = [
  /(?:^|\/\/)(?:www\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)([\w-]{6,})/,
  /(?:^|\/\/)youtu\.be\/([\w-]{6,})/,
];

function el(tagName, properties, children = []) {
  return { type: 'element', tagName, properties, children };
}

function textOf(node) {
  if (node.type === 'text') return node.value;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(textOf).join('');
}

function youtubeId(url) {
  for (const pattern of YOUTUBE) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/**
 * Turn a paragraph that is only a video link into a poster frame that loads
 * the player on click.
 *
 *   https://www.youtube.com/watch?v=ID    -> poster, no caption
 *   [Nihilistic AI](https://youtu.be/ID)  -> poster captioned "Nihilistic AI"
 *
 * Posts stay plain Markdown: no shortcodes, no MDX, and the URL is a real link
 * so the reference survives without JavaScript.
 */
export function rehypeVideo() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || index === null || index === undefined) return;
      if (node.tagName !== 'p') return;

      const meaningful = node.children.filter((child) => !(child.type === 'text' && !child.value.trim()));
      if (meaningful.length !== 1) return;

      const link = meaningful[0];
      if (link.type !== 'element' || link.tagName !== 'a') return;

      const href = link.properties?.href;
      if (typeof href !== 'string') return;

      const id = youtubeId(href);
      if (!id) return;

      // A poster image authored in Markdown (already optimised by Astro's
      // image pipeline) only needs the framing, not a second <img>.
      const authoredPoster = link.children.find(
        (child) => child.type === 'element' && child.tagName === 'img',
      );
      if (authoredPoster) {
        const rawCaption =
          (authoredPoster.properties?.title ?? authoredPoster.properties?.alt ?? '').trim();
        const caption = rawCaption && rawCaption.toLowerCase() !== 'video' ? rawCaption : '';
        authoredPoster.properties = { ...authoredPoster.properties };
        delete authoredPoster.properties.title;
        if (!authoredPoster.properties.alt) authoredPoster.properties.alt = '';

        link.properties = {
          ...link.properties,
          className: ['video-poster'],
          'data-video-id': id,
          'data-video-title': caption || 'Video',
          'aria-label': caption ? `Play video: ${caption}` : 'Play video on YouTube',
        };

        link.children.push(el('span', { className: ['video-play'], 'aria-hidden': 'true' }));

        const children = [link];
        if (caption) {
          children.push(el('figcaption', { className: ['caption'] }, [{ type: 'text', value: caption }]));
        }
        parent.children[index] = el(
          'figure',
          { className: ['figure', 'video', ...(caption ? ['has-caption'] : [])] },
          children,
        );
        return;
      }

      const label = textOf(link).trim();
      const caption = label && !label.startsWith('http') ? label : '';
      const watchUrl = `https://www.youtube.com/watch?v=${id}`;

      const poster = el('a', {
        href: watchUrl,
        className: ['video-poster'],
        'data-video-id': id,
        'data-video-title': caption || 'Video',
        'aria-label': caption ? `Play video: ${caption}` : 'Play video on YouTube',
      }, [
        el('img', {
          src: `/videos/${id}.jpg`,
          alt: '',
          width: 1280,
          height: 720,
          loading: 'lazy',
          decoding: 'async',
          // posters are fetched by scripts/fetch-posters.mjs; fall back to the
          // CDN if a new video was added without running it
          onerror: `this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'`,
        }),
        el('span', { className: ['video-play'], 'aria-hidden': 'true' }),
      ]);

      const children = [poster];
      if (caption) {
        children.push(el('figcaption', { className: ['caption'] }, [{ type: 'text', value: caption }]));
      }

      parent.children[index] = el(
        'figure',
        { className: ['figure', 'video', ...(caption ? ['has-caption'] : [])] },
        children,
      );
    });
  };
}
