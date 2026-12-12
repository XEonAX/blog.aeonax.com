import { visit } from 'unist-util-visit';
import { readFileSync } from 'node:fs';

// Card metadata is fetched ahead of time by scripts/fetch-preview.mjs, so the
// build never reaches the network for a link preview.
const previews = JSON.parse(readFileSync('src/data/previews.json', 'utf8'));

const el = (tagName, properties, children = []) => ({
  type: 'element',
  tagName,
  properties,
  children,
});

/**
 * A paragraph that is a link wrapping an image becomes a link card:
 *
 *   [![](./images/card-cyberpunk.jpg)](https://store.steampowered.com/app/1091500/)
 *
 * The image is authored in Markdown, so Astro optimises it; the title,
 * description and domain come from previews.json. Links without preview data
 * are left untouched.
 */
export function rehypeLinkCard() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || index === null || index === undefined) return;
      if (node.tagName !== 'p') return;

      const meaningful = node.children.filter(
        (child) => !(child.type === 'text' && !child.value.trim()),
      );
      if (meaningful.length !== 1) return;

      const link = meaningful[0];
      if (link.type !== 'element' || link.tagName !== 'a') return;

      const img = link.children.find((child) => child.type === 'element' && child.tagName === 'img');
      if (!img) return;

      const href = link.properties?.href;
      const meta = typeof href === 'string' ? previews[href] : undefined;
      if (!meta) return;

      img.properties = { ...img.properties, alt: '', className: ['link-card-thumb'] };

      // a site name that just repeats the title tells the reader nothing
      const label =
        meta.site && meta.site.toLowerCase() !== meta.title.toLowerCase() ? meta.site : meta.domain;

      const text = el('span', { className: ['link-card-text'] }, [
        el('span', { className: ['link-card-title'] }, [{ type: 'text', value: meta.title }]),
        ...(meta.description
          ? [el('span', { className: ['link-card-desc'] }, [{ type: 'text', value: meta.description }])]
          : []),
        el('span', { className: ['link-card-domain'] }, [{ type: 'text', value: label }]),
      ]);

      link.properties = { ...link.properties, className: ['link-card-link'] };
      link.children = [img, text];

      parent.children[index] = el('figure', { className: ['link-card'] }, [link]);
    });
  };
}
