import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import { readFileSync } from 'node:fs';
import { notes } from './notes.js';
import known from '../sand/pictures/index.js';

const raw = readFileSync('./content/site.yaml', 'utf8'),
  line = (k: string) => raw.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
export const site = {
  title: line('title'),
  description: line('description'),
  count: line('goatcounter') && `https://${line('goatcounter')}.goatcounter.com/count`,
  grep: line('grep')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean),
  sections: [...raw.matchAll(/^\s+-\s*(\S+)/gm)].map((m) => m[1]),
};
export const root = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const panels = (e: { id: string; data: Record<string, unknown> }, names: string[]) => {
  const said = String(e.data.panels ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (said.length !== names.length)
    throw new Error(`content/${e.id}.md: "panels:" needs ${names.length} names with commas between them`);
  return names.map((n, i) => [n, said[i]] as [string, string]);
};
export const page = async (id: string) => {
  const e = await getEntry('pages', id);
  if (!e) throw new Error(`content/${id}.md is missing`);
  return e;
};
export const html = (e: { id?: string; rendered?: { html: string } }) =>
  (e.rendered?.html ?? '').replace(/<a href="sand:([\w-]+)"[^>]*>(.*?)<\/a>/gs, (_, k, words) => {
    if (!(k in known))
      throw new Error(
        `content/${e.id}.md: the sand has no picture called "${k}". It knows: ${Object.keys(known).join(', ')}`,
      );
    return `<button type="button" data-sand="${k}" aria-pressed="false">${words}</button>`;
  });
export const text = (s: string) => s.replace(/<[^>]+>/g, '').trim();
export const chapters = (h: string) => {
  const [lead, ...rest] = h.split(/<h2[^>]*>/);
  return {
    lead: lead.trim(),
    parts: rest.map((p) => {
      const [title, ...body] = p.split('</h2>');
      return { title: text(title), html: body.join('</h2>').trim() };
    }),
  };
};
const titled = (e: { id: string; collection: string; data: { title?: string }; rendered?: { html: string } }) => {
  const h = html(e),
    m = h.match(/^\s*<h1[^>]*>(.*?)<\/h1>\s*/s),
    title = e.data.title ?? (m && text(m[1]));
  if (!title) throw new Error(`content/${e.collection}/${e.id}.md: start it with # and a title`);
  return { title, rest: m ? h.slice(m[0].length) : h };
};
const plain = (s: string) =>
  text(s)
    .replace(/&#39;/g, '’')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
export const day = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export async function picture(id: string, p: unknown, words: string) {
  if (typeof p === 'string' && p in known) return { 'data-sand': p };
  if (p && !(p as ImageMetadata).src)
    throw new Error(
      `content/${id}.md: there is no picture "${p}". Use an image next to the file, such as ./photo.jpg, or one the sand knows: ${Object.keys(known).join(', ')}`,
    );
  if (p)
    return {
      'data-sand': `own:${id}`,
      'data-image': (await getImage({ src: p as ImageMetadata, width: 256, format: 'webp', quality: 70 })).src,
    };
  return { 'data-sand': `own:${id}`, 'data-words': words };
}

export async function jobs() {
  return (await getCollection('work')).sort((a, b) => (b.data.from ?? '').localeCompare(a.data.from ?? ''));
}

const DATED = /^(\d{4}-\d{2}-\d{2})\b\s*(.*)$/;
export type Project = Awaited<ReturnType<typeof projects>>[number];
export async function projects() {
  const all = (await getCollection('projects')).map((e) => {
    const { title, rest } = titled(e),
      { lead, parts } = chapters(rest),
      first = lead.match(/^\s*<p>(.*?)<\/p>/s);
    if (!first) throw new Error(`content/projects/${e.id}.md: say what it is in a sentence under the title`);
    const summary = first[1],
      about: string[] = [lead.slice(first[0].length)],
      log: { date: Date; title: string; html: string }[] = [];
    for (const p of parts) {
      const m = p.title.match(DATED);
      if (m) {
        const date = new Date(m[1]);
        if (Number.isNaN(+date)) throw new Error(`content/projects/${e.id}.md: ${m[1]} is not a date`);
        log.push({ date, title: m[2], html: p.html });
      } else about.push(`<h2>${p.title}</h2>${p.html}`);
    }
    log.sort((a, b) => +b.date - +a.date);
    return {
      id: e.id,
      title,
      summary,
      ...e.data,
      about: about.join(''),
      log,
      latest: log[0]?.date ?? new Date(`${e.data.year ?? 1970}-01-01`),
    };
  });
  return all.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || +b.latest - +a.latest);
}
export const racked = (all: Project[]) =>
  (['running', 'next', 'done'] as const).flatMap((s) => all.filter((p) => p.status === s));

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
export function sentences(md: string) {
  const out: string[] = [];
  for (const block of md.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/)) {
    if (/^\s*(#|\[\^[^\]]+\]:)/.test(block)) continue;
    const s = block
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[\^[^\]]+\]/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`>]/g, '')
      .split(/(?<=[.!?…:]["”’)]*)\s+|\n\s*(?:[-*]|\d+\.)\s+/)
      .map((q) =>
        q
          .replace(/^\s*(?:[-*]|\d+\.)\s+/, '')
          .replace(/\s+/g, ' ')
          .trim(),
      )
      .filter(words);
    if (s.length) out.push(...(out.length ? [''] : []), ...s);
  }
  return out;
}
export async function articles() {
  return (await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft))
    .map((e) => {
      const lines = sentences(e.body ?? ''),
        bars = lines.map(words),
        { title, rest } = titled(e),
        date = e.data.date ?? new Date(e.id.slice(0, 10));
      if (Number.isNaN(+date))
        throw new Error(
          `content/articles/${e.id}.md: start the file's name with a date, such as 2026-12-30-my-title.md`,
        );
      return {
        slug: e.id.replace(/^\d{4}-\d{2}-\d{2}-/, ''),
        title,
        date,
        rest,
        summary: plain((rest.match(/<p>(.*?)<\/p>/s)?.[1] ?? '').replace(/<sup>.*?<\/sup>/g, '')).slice(0, 200),
        lines,
        bars,
        minutes: Math.max(1, Math.round(bars.reduce((x, y) => x + y, 0) / 220)),
      };
    })
    .sort((a, b) => +b.date - +a.date);
}

export async function scales() {
  const { parts, body } = { parts: [] as [string, unknown[][]][], body: (await page('scales')).body ?? '' };
  for (const chunk of body.split(/^## /m).slice(1)) {
    const [family, ...lines] = chunk.split('\n'),
      rows = lines
        .filter((l) => l.startsWith('|'))
        .slice(2)
        .map((l) =>
          l
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim()),
        );
    parts.push([
      family.trim(),
      rows.map(([name, ar, first, steps, down]) => {
        try {
          notes(first, steps);
        } catch (e) {
          throw new Error(`content/scales.md, ${name}: ${(e as Error).message}`);
        }
        return [name, ar, first, steps, ...(down ? [down.split(/\s+/).map(Number)] : [])];
      }),
    ]);
  }
  return parts;
}

export async function road() {
  const e = await page('road'),
    mer = (a: number) => Math.log(Math.tan(Math.PI / 4 + (a * Math.PI) / 360)),
    k = 1000 / ((30 * Math.PI) / 180);
  const stops = chapters(html(e)).parts.map(({ title, html }) => {
    const m = title.match(/^(.*?)\s*\((-?[\d.]+),\s*(-?[\d.]+)\)$/);
    if (!m) throw new Error(`content/road.md: "${title}" needs its place, such as ## Dublin (53.35, -6.26)`);
    return {
      name: m[1],
      html,
      at: [(((+m[3] + 12.5) * Math.PI) / 180) * k, (mer(56.2) - mer(+m[2])) * k].map((v) => +v.toFixed(1)),
    };
  });
  return { data: e.data as Record<string, string>, stops };
}
export type { CollectionEntry };
