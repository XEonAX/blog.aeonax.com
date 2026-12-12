# Working in this repository

A personal blog. The owner writes; agents migrate, restructure and fix.

## Commands

```bash
pnpm build          # required before claiming anything works
pnpm verify         # astro check + legacy URL check + internal link check
```

If a change demonstrably did not reach `dist/`, clear both caches and rebuild:
`rm -rf .astro node_modules/.astro`. Do this reactively, never as a habit —
Astro already clears the content store when config or the schema changes, and
a build normally picks up Markdown, image and plugin edits on its own.

Never delete `.astro` while `pnpm dev` is running — it breaks the server's
content-assets module and `image()` silently starts resolving to nothing
(new covers stop appearing, with only a `/_image/` 4xx in the log). Stop the
server, clear the caches, then start it again.

## Content contract

Posts live in `src/content/posts/<folder>/index.md`. Front matter is validated
by `src/content.config.ts`; a bad field fails the build with the field name.

```yaml
---
title: Attempts at Machine Learning
subtitle: The author's one-line summary; shown in the list, not in the article
source: https://example.com/original   # where it was first published; never rendered
description: Optional meta summary for search, RSS and the list; falls back to subtitle.
slug: attempts-at-machine-learning   # the public URL, permanent
pubDate: 2020-07-17T02:07:37+05:30
updated: 2026-05-07T16:26:56+05:30       # optional; real revision date, never the build time
cover: ./cover.webp                  # optional; the post header image, also og:image
coverAlt: What the cover shows
coverCaption: Optional caption under the header image
coverInArticle: false                 # optional; list/OG-only cover, article opens without it
draft: false                          # optional, defaults to false
---
```

Rules:

- `coverCaptionMono: true` sets a caption in monospace — use it when the caption
  is code people will copy (the Morse covers), not prose. Such captions are
  hidden from assistive tech, because `coverAlt` already states what they mean.
- `coverAlt` states what the image means, in plain words, and is also emitted as
  `og:image:alt`. If the visible caption is a code or a puzzle, the alt is the
  answer — an assistive-tech user should not have to decode anything. Never copy
  alt from source metadata without checking the picture.
- `source` is provenance only. Record it, never render it, and never link to
  LinkedIn from the site.
- `subtitle` is the author's words — never invent one. If a post has no
  subtitle, omit it; the page simply shows the title.
- **Never change an existing `slug`.** Links and search results depend on it.
- `slug` must be lowercase words separated by dashes.
- Folder names are free-form; the URL comes from `slug`, not the folder.
- The cover is rendered above the body by the post layout — never repeat it
  as a figure inside the Markdown.
- Keep post figures and covers inside the post folder and reference them
  relatively (`./images/01-bot.webp`). Astro optimises them at build time.
- Shared images (avatar, video posters) live in `src/images/` and are imported
  or referenced relatively; never put them in `public/`, which is not optimised.
- `public/` is only for icons, the CNAME and fonts.

## Writing Markdown

Embeds need no shortcodes or components:

```md
![Alt text](./images/board.webp "Caption shown under the figure")

[![Nihilistic AI](../../../images/videos/9m6jbNQ7R9s.jpg "Nihilistic AI")](https://www.youtube.com/watch?v=9m6jbNQ7R9s)
```

Standalone images become figures with an optional caption. A video is a Markdown image (the
poster) wrapped in the YouTube link: the image goes through Astro's optimiser,
the link is the no-JS fallback, and `src/lib/rehype-video.mjs` swaps in the
player on click.

A link card is the same shape, with a non-YouTube href:

```bash
pnpm link-card https://example.com/thing --slug my-post --name thing
```

That fetches the page's Twitter/Open Graph title, description, site name and
image into `src/data/previews.json`, and copies the image into the post. Then
write:

```md
[![](./images/card-thing.png)](https://example.com/thing)
```

`src/lib/rehype-link-card.mjs` renders it; a URL without an entry stays a plain
image link, and the build itself never fetches anything.

**Fetching is the happy path, not the rule.** When the page's metadata is poor
the fetcher says so ("needs a hand: …"), and the card should be written from
reading the page instead:

```bash
pnpm link-card <url> --slug <post> --name <base> \
  --title "Cyberpunk 2077" --description "…" --site "Steam" --image path/to/image.png
```

Curated entries are kept — re-running without `--force` skips a URL that is
already in `previews.json`.

For a `*.aeonax.com` link, do not use the site's own `og:image`. Take the project
art from the portfolio repo instead (`~/Projects/sumantvanage.com/src/images`):

| URL | Image |
| --- | --- |
| `towerpunk.aeonax.com` | `prototypes/towerpunk.png` |
| `rpg.aeonax.com` | `prototypes/rpg.png` |
| `trails.aeonax.com` | `experiments/ANXTrails.png` |
| `guid.aeonax.com` | `experiments/ANXGuid.png` |
| `stonks.aeonax.com` | `work/anxstonks.png` |

Those app sites expose whatever their build produced — a landing-page
screenshot, or in ANXStonks' case an `og:image` on a dead port — and the
portfolio images are the ones drawn for the purpose.

`pnpm videos` fills in missing posters and rewrites bare YouTube links into that
form, so write the plain link and run it:

```md
https://www.youtube.com/watch?v=9m6jbNQ7R9s
[Nihilistic AI](https://www.youtube.com/watch?v=9m6jbNQ7R9s)
```

A link that sits inside a sentence stays a link.

## Structured data

Posts emit one `BlogPosting` plus the `Person` it references; nothing else.
That is deliberate — FAQ and HowTo rich results are retired, the sitelinks
search box is gone, and breadcrumbs/video markup would describe things the
page does not show. Do not add types because a blog post about schema said to.

`dateModified` comes from the source's real revision date (LinkedIn's
`dateModified` on import). Never stamp it with build time.

## Design

Every visible element must carry information: what something is, what state it
is in, or where the reader can go next. If it only announces that someone knew
how to make it, delete it.

- No monospace eyebrows, serial numbers, "sheet"/"module" labels, badges, or
  status dots unless they report a real, changing state.
- No copy about the stack, the build, or the process. "Page not found", not a
  metaphor about missing sheets.
- Numbers on figures and headings only if something refers to them.
- Prefer type hierarchy and spacing to borders, boxes and background texture.
- One accent colour, chosen for a reason.

## Migrating external posts

Figure captions live in `<figcaption>` next to the image, not in `alt`. Both
must be carried over: `alt` describes the picture, the caption is the author's
own line under it. If the source has no caption, do not invent one — the alt
is enough.

Preserve the author's words — including typos, odd capitalisation and jokes.
Adapt structure only: headings, image captions, embeds. Do not "improve"
sentences, do not summarise, do not add introductions.

If the source has a publication date, use it in `pubDate`, converting the
timezone correctly (the owner is in Asia/Kolkata).

## Don't

- Don't add MDX, Tailwind or a UI framework. The CSS is hand-written on purpose.
- Don't add a component for a one-off embed; extend the rehype plugins instead.
- Don't rewrite `global.css` wholesale; tune tokens.
- Don't commit `dist/`, `.astro/` or `node_modules/`.
- Don't prune or rewrite a link because it stopped working. A published post is
  a record of its time — the ANXRacers store list still points at the App Store
  listing that existed in 2023. Fix links that were wrong when written; leave
  links the world broke.
