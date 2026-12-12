export const SITE = {
  title: 'AEonAX',
  tagline: 'Grower of Codes, Maker of Art, Hacker of softwares',
  description:
    'Notes on games, machine-learning experiments, and the things built along the way.',
  author: 'Sumant Vanage',
  url: 'https://blog.aeonax.com',
  avatar: '/avatar.webp',
  social: [
    { name: 'GitHub', url: 'https://github.com/xeonax' },
    { name: 'X', url: 'https://twitter.com/aeonax' },
  ],
} as const;

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
    .format(date)
    .toUpperCase();
}

export function formatLedgerDate(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}.${get('month')}.${get('day')}`;
}

export function readingTime(body: string | undefined) {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
