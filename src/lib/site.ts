export const SITE = {
  title: 'AEonAX’s Blog',
  tagline: 'Grower of Codes, Maker of Art, Hacker of softwares',
  description:
    'Notes on games, machine-learning experiments, and the things built along the way.',
  author: 'AEonAX',
  url: 'https://blog.aeonax.com',
  social: [
    { name: 'GitHub', url: 'https://github.com/xeonax' },
    { name: 'X', url: 'https://twitter.com/aeonax' },
  ],
} as const;

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

export function readingTime(body: string | undefined) {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
