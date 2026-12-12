import { visit } from 'unist-util-visit';

const isWhitespace = (node) => node.type === 'text' && node.value.trim() === '';

/**
 * Wrap a standalone image in a <figure>, so it can carry a numbered caption.
 * `![alt](src "caption")` renders as <figure><img alt="alt"><figcaption>caption</figcaption></figure>.
 * Images without a title stay uncaptioned; the figure counter in CSS only
 * labels figures that actually have something to say.
 */
export function rehypeFigure() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || index === null || index === undefined) return;
      if (node.tagName !== 'p') return;

      const meaningful = node.children.filter((child) => !isWhitespace(child));
      if (meaningful.length !== 1) return;

      const img = meaningful[0];
      if (img.type !== 'element' || img.tagName !== 'img') return;

      const caption = img.properties?.title;
      img.properties = { ...img.properties };
      delete img.properties.title;
      img.properties.loading = 'lazy';
      img.properties.decoding = 'async';

      const children = [img];
      if (typeof caption === 'string' && caption.trim() !== '') {
        children.push({
          type: 'element',
          tagName: 'figcaption',
          properties: { className: ['caption'] },
          children: [{ type: 'text', value: caption }],
        });
      }

      parent.children[index] = {
        type: 'element',
        tagName: 'figure',
        properties: { className: caption ? ['figure', 'has-caption'] : ['figure'] },
        children,
      };
    });
  };
}
