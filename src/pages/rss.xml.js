import { articles, site } from '../lib/content';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export async function GET({ site: url }) {
  const items = (await articles())
    .map(
      (a) =>
        `<item><title>${esc(a.title)}</title><link>${new URL(`articles/${a.slug}`, url)}</link><guid>${new URL(`articles/${a.slug}`, url)}</guid><pubDate>${a.date.toUTCString()}</pubDate>${a.summary ? `<description>${esc(a.summary)}</description>` : ''}</item>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.title)}</title><link>${url}</link><description>${esc(site.description)}</description>${items}</channel></rss>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
