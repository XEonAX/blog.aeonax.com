// Makes every YouTube reference in a post a self-hosted, Astro-optimised poster.
//
//   node scripts/sync-videos.mjs
//
// For each post it finds standalone YouTube links, downloads the best poster
// into src/images/videos/<id>.jpg, and rewrites the line to a Markdown image
// wrapped in the video link:
//
//   [![Nihilistic AI](../../../images/videos/9m6jbNQ7R9s.jpg "Nihilistic AI")](https://www.youtube.com/watch?v=9m6jbNQ7R9s)
//
// Astro optimises the image; the rehype plugin turns the link into a figure
// with a play button and loads the player on click.
import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const CONTENT = 'src/content/posts';
const POSTERS = 'src/images/videos';
const RELATIVE = '../../../images/videos';
const CANDIDATES = ['maxresdefault', 'hq720', 'sddefault', 'hqdefault'];
const URL_PATTERN = /(?:youtube\.com\/(?:watch\?(?:[^)\s]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/;

const exists = async (file) => {
  try {
    return (await stat(file)).size > 0;
  } catch {
    return false;
  }
};

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

async function ensurePoster(id) {
  const target = join(POSTERS, `${id}.jpg`);
  if (await exists(target)) return true;
  for (const name of CANDIDATES) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`);
    if (!response.ok) continue;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length < 2000) continue;
    await writeFile(target, buffer);
    console.log(`poster ${id} (${name})`);
    return true;
  }
  console.warn(`no poster available for ${id}`);
  return false;
}

// A line is a standalone video reference when, stripped, it is either a bare
// YouTube URL or a single Markdown link whose target is YouTube.
function parseLine(line) {
  const trimmed = line.trim();

  // already a poster reference from a previous run
  const poster = trimmed.match(
    /^\[!\[[^\]]*\]\(\.\.\/\.\.\/\.\.\/images\/videos\/([\w-]+)\.jpg(?:\s+"[^"]*")?\)\]\((https?:\/\/[^)\s]+)\)$/,
  );
  if (poster) return { id: poster[1], title: '', url: poster[2], existing: true };

  if (URL_PATTERN.test(trimmed) === false) return null;

  const bare = trimmed.match(/^<?(https?:\/\/[^\s>]+)>?$/);
  if (bare && URL_PATTERN.test(bare[1])) {
    return { title: '', url: bare[1], whole: true };
  }

  const link = trimmed.match(/^\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/);
  if (link && URL_PATTERN.test(link[2])) {
    return { title: link[1].trim(), url: link[2], whole: true };
  }
  return null;
}

await mkdir(POSTERS, { recursive: true });
const files = (await walk(CONTENT)).filter((file) => file.endsWith('.md'));

let changed = 0;
let videos = 0;

for (const file of files) {
  const lines = (await readFile(file, 'utf8')).split('\n');
  let touched = false;

  for (let index = 0; index < lines.length; index += 1) {
    const parsed = parseLine(lines[index]);
    if (!parsed) continue;
    const id = parsed.id ?? parsed.url.match(URL_PATTERN)?.[1];
    if (!id) continue;
    videos += 1;
    if (!(await ensurePoster(id))) continue;
    if (parsed.existing) continue;

    const escaped = parsed.title.replace(/"/g, "'");
    const caption = escaped ? ` "${escaped}"` : '';
    const alt = escaped || 'Video';
    lines[index] = `[![${alt}](${RELATIVE}/${id}.jpg${caption})](${parsed.url})`;
    touched = true;
  }

  if (touched) {
    await writeFile(file, lines.join('\n'), 'utf8');
    changed += 1;
  }
}

console.log(`\n${videos} video references across ${files.length} posts; ${changed} posts rewritten.`);
