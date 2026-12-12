# Working in this repository

A personal blog. The owner writes; agents migrate, restructure and fix.

## Commands

```bash
pnpm build          # required before claiming anything works
pnpm verify         # astro check + legacy URL check + internal link check
```

If Markdown edits don't appear in `dist/`, the `.astro/` cache is stale:
`rm -rf .astro` and rebuild.

## Content contract

Posts live in `src/content/posts/<folder>/index.md`. Front matter is validated
by `src/content.config.ts`; a bad field fails the build with the field name.

```yaml
---
title: Attempts at Machine Learning
description: One sentence, used for meta tags, RSS and the index.
slug: attempts-at-machine-learning   # the public URL, permanent
pubDate: 2020-07-17T02:07:37+05:30
cover: ./cover.webp                  # optional, used for og:image
coverAlt: What the cover shows
draft: false                          # optional, defaults to false
---
```

Rules:

- **Never change an existing `slug`.** Links and search results depend on it.
- `slug` must be lowercase words separated by dashes.
- Folder names are free-form; the URL comes from `slug`, not the folder.
- Keep post assets inside the post folder and reference them relatively
  (`./images/01-bot.webp`). Astro optimises them at build time.
- Image sources are WebP where possible; the build emits sized variants.

## Writing Markdown

Embeds need no shortcodes or components:

```md
![Alt text](./images/board.webp "Caption shown under the figure")

https://www.youtube.com/watch?v=9m6jbNQ7R9s      -> poster, no caption
[Nihilistic AI](https://www.youtube.com/watch?v=9m6jbNQ7R9s)  -> poster captioned
```

Standalone images become numbered figures; standalone video links become
click-to-load posters (see `src/lib/rehype-figure.mjs` and
`src/lib/rehype-video.mjs`). A link that sits inside a sentence stays a link.

## Migrating external posts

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
