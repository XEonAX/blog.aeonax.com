# blog.aeonax.com

Static site for [blog.aeonax.com](https://blog.aeonax.com), built with Astro.
Plain Markdown in, static HTML out — no database, no runtime, no comments widget.

## Requirements

- Node 22 or newer
- pnpm 11 (`corepack enable pnpm`)

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Local dev server on :4321 |
| `pnpm build` | Writes the site to `dist/` |
| `pnpm preview` | Serves `dist/` |
| `pnpm videos` | Downloads missing YouTube posters into `src/images/videos` |
| `pnpm check` | Type-checks `.astro` files and content schemas |
| `pnpm check:urls` | Asserts the legacy URLs still exist in `dist/` |
| `pnpm check:links` | Fails on broken internal links or anchors |
| `pnpm verify` | All of the above, in CI order |

## Layout

```
src/content/posts/<folder>/index.md   one post, with its images beside it
src/content.config.ts                 front matter schema (the contract)
src/layouts/Base.astro                document shell, meta, fonts
src/lib/rehype-*.mjs                  image figures, YouTube posters
src/images/                           site images (avatar), video posters
src/styles/global.css                 the whole design system
public/                               fonts, icons, CNAME — no photos
scripts/                              URL and link checks
```

## Publishing

Push to `master`. GitHub Actions type-checks, builds, verifies links, and
publishes `dist/` to GitHub Pages.

One-time setup after the first push: **Settings → Pages → Source: GitHub
Actions**. The custom domain comes from `public/CNAME`.

## Search engines

Generated, no manual work: `/sitemap-index.xml` with a per-post `lastmod`,
`/robots.txt`, canonical URLs, Open Graph and Twitter tags with image
dimensions, and `BlogPosting` JSON-LD on every post. The 404 is `noindex`.

Once, by hand:

1. Verify the site in Google Search Console, then submit
   `https://blog.aeonax.com/sitemap-index.xml`.
2. Do the same in Bing Webmaster Tools — it can import the verification from
   Search Console.

## Ground rules

- **Slugs are permanent.** `/posts/<slug>/` URLs have been public since 2020.
  Renaming one breaks inbound links and search results.
- **Prose is the author's.** Migrated posts keep their original wording, typos
  included. Fix facts or links, never voice.
- **No MDX, no shortcodes.** Posts are Markdown; embeds are ordinary links.
- **Add verification, not machinery.** If a new feature needs a dependency,
  it should earn it.

Images are never served from `public/`: post figures and covers sit in the post
bundle, posters and the avatar in `src/images/`, and all of them go through
Astro's image pipeline (sized WebP, hashed filenames).

`.astro/` and `node_modules/.astro/` cache rendered Markdown and transformed
images. If an edit doesn't show up in `dist/`, `rm -rf .astro node_modules/.astro`
and rebuild.
