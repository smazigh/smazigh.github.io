#!/usr/bin/env node
/* Checks the site as files: links, meta tags, headings, contrast, page weight,
   sitemap and feed. No packages needed. Usage: node tools/check.mjs
   Exits with 1 if anything is broken. Open TODOs are listed, not counted as errors. */
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://seif-mazigh.com';
const MAX_KB = 120;
const bad = [], todos = [];
const read = p => readFileSync(join(root, p), 'utf8');
const fail = (where, what) => bad.push(`${where}: ${what}`);
const text = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();

const pages = [];
(function walk(dir) {
  for (const f of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules') continue;
    const p = posix.join(dir, f.name);
    if (f.isDirectory()) walk(p); else if (p.endsWith('.html')) pages.push(p);
  }
})('');

const urlOf = p => '/' + p.replace(/index\.html$/, '');
const fileOf = url => { const u = decodeURI(url.split(/[?#]/)[0]); return u.endsWith('/') ? u.slice(1) + 'index.html' : u.slice(1); };
const html = Object.fromEntries(pages.map(p => [p, read(p)]));
const seen = { title: {}, description: {} };
const indexed = [];
let links = 0;

for (const p of pages) {
  const h = html[p], url = urlOf(p);
  const meta = n => h.match(new RegExp(`<meta (?:name|property)="${n}" content="([^"]*)"`))?.[1];
  const title = text(h.match(/<title>(.*?)<\/title>/s)?.[1] ?? ''), description = meta('description') ?? '';
  const noindex = /noindex/.test(meta('robots') ?? '');
  if (!noindex) indexed.push(url);

  if (!title || title.length > 75) fail(p, `title is ${title.length} characters`);
  if (description.length < 25 || description.length > 170) fail(p, `description is ${description.length} characters`);
  for (const [k, v] of Object.entries({ title, description })) { if (seen[k][v]) fail(p, `same ${k} as ${seen[k][v]}`); seen[k][v] = p; }
  if (!/<html lang="en">/.test(h)) fail(p, 'no language');
  if (!/name="viewport"/.test(h)) fail(p, 'no viewport');
  const canonical = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!noindex && canonical !== SITE + url) fail(p, `canonical is ${canonical}`);
  for (const n of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) if (!meta(n)) fail(p, `no ${n}`);
  const image = meta('og:image')?.replace(SITE, '');
  if (image && !existsSync(join(root, image))) fail(p, `social image ${image} is missing`);

  const heads = [...h.matchAll(/<h([1-6])/g)].map(m => +m[1]);
  if (heads.filter(x => x === 1).length !== 1) fail(p, 'needs exactly one h1');
  heads.reduce((a, b) => { if (b > a + 1) fail(p, `heading jumps from h${a} to h${b}`); return b; }, 0);
  for (const [img] of h.matchAll(/<img [^>]*>/g)) if (!/ alt="/.test(img) || !/ width="/.test(img) || !/ height="/.test(img)) fail(p, 'image without alt, width or height');
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  for (const id of ids) if (ids.filter(x => x === id).length > 1) fail(p, `id ${id} is used twice`);

  for (const [, href] of h.matchAll(/ (?:href|src)="([^"]+)"/g)) {
    links++;
    if (/^(https?:|mailto:|data:)/.test(href)) { if (href.startsWith('http:')) fail(p, `insecure link ${href}`); continue; }
    const target = href.startsWith('#') ? p : fileOf(new URL(href, SITE + url).pathname);
    if (!existsSync(join(root, target)) || !statSync(join(root, target)).isFile()) { fail(p, `broken link ${href}`); continue; }
    const hash = href.split('#')[1];
    if (hash && !new RegExp(` id="${hash}"`).test(html[target] ?? '')) fail(p, `no element with id ${hash}`);
  }
  for (const [, t] of h.matchAll(/class="todo">(.*?)<\/span>/g)) if (/TODO/.test(t)) todos.push(`${url}  ${text(t)}`);
}

// sitemap and feed agree with the pages
const map = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace(SITE, ''));
for (const u of indexed) if (!map.includes(u)) fail('sitemap.xml', `${u} is missing`);
for (const u of map) if (!indexed.includes(u)) fail('sitemap.xml', `${u} is not a public page`);
const posts = pages.filter(p => p.startsWith('posts/')).map(urlOf), feed = read('feed.xml');
for (const u of posts) if (!feed.includes(`<id>${SITE}${u}</id>`)) fail('feed.xml', `${u} is missing`);

// page weight: HTML plus everything the page itself loads
const css = read('assets/site.css'), size = p => statSync(join(root, p)).size;
const fonts = [...css.matchAll(/url\(([^)]+)\)/g)].reduce((n, m) => n + size('assets/' + m[1]), 0);
const weights = pages.map(p => {
  const own = [...html[p].matchAll(/<(?:img|script) [^>]*src="(\/[^"]+)"/g)].reduce((n, m) => n + size(m[1].slice(1)), 0);
  return [urlOf(p), (size(p) + size('assets/site.css') + fonts + own) / 1024];
}).sort((a, b) => b[1] - a[1]);
for (const [u, kb] of weights) if (kb > MAX_KB) fail(u, `weighs ${kb.toFixed(0)} KB, limit ${MAX_KB}`);

// contrast of every text and background pair, in both themes
const vars = block => Object.fromEntries([...block.matchAll(/--([a-z-]+):(#[0-9a-f]{3,6})/g)].map(m => [m[1], m[2]]));
const light = vars(css.slice(css.indexOf(':root{'), css.indexOf('@media (prefers-color-scheme:dark)')));
const dark = { ...light, ...vars(css.slice(css.indexOf('@media (prefers-color-scheme:dark)'), css.indexOf('*{box-sizing'))) };
const lum = hex => {
  const f = hex.length === 4 ? [...hex.slice(1)].map(x => x + x).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const pairs = [['ink', 'ground'], ['soft', 'ground'], ['ink', 'tint'], ['on-field', 'field'], ['on-go', 'go'], ['on-slow', 'slow'], ['field', 'on-field']];
let lowest = [99];
for (const [name, v] of [['light', light], ['dark', dark]]) for (const [a, b] of pairs) {
  const r = ratio(v[a], v[b]);
  if (r < lowest[0]) lowest = [r, `${a} on ${b}, ${name}`];
  if (r < 4.5) fail('site.css', `${a} on ${b} in ${name} has contrast ${r.toFixed(2)}`);
}

console.log(`${pages.length} pages, ${links} links and files, ${map.length} in the sitemap`);
console.log(`heaviest page: ${weights[0][0]} ${weights[0][1].toFixed(0)} KB, home ${weights.find(w => w[0] === '/')[1].toFixed(0)} KB, before compression`);
console.log(`lowest contrast: ${lowest[0].toFixed(1)} (${lowest[1]})`);
if (todos.length) console.log(`\n${todos.length} open facts:\n  ${todos.join('\n  ')}`);
if (bad.length) { console.error(`\n${bad.length} problems:\n  ${bad.join('\n  ')}`); process.exit(1); }
console.log('\nNothing broken.');
