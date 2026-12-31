import { root } from './root.js';
const got = {};

// public/sand/<name>.bin holds the steps between neighbouring points, squeezed.
export const load = (name) =>
  (got[name] ||= unpack(`${root}sand/${name}.bin`).catch((e) => {
    got[name] = null;
    throw e;
  }));
async function unpack(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const b = new Uint8Array(
    await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(),
  );
  const h = b[0] | (b[1] << 8),
    head = JSON.parse(new TextDecoder().decode(b.subarray(2, 2 + h))),
    out = {};
  for (const [name, { at, m, s, z, n, k, d }] of Object.entries(head)) {
    const q = new Uint16Array(m * s);
    let i = 2 + h + at;
    for (let c = 0; c < s; c++)
      for (let j = 0, v = 0; j < m; j++) {
        let x = 0,
          u = 0,
          y;
        do {
          y = b[i++];
          x |= (y & 127) << u;
          u += 7;
        } while (y & 128);
        v += x & 1 ? -(x + 1) / 2 : x / 2;
        q[j * s + c] = s === 3 && c === 0 ? v : v * z;
      }
    if (n) {
      q.names = k;
      q.d = d;
      q.part = Uint8Array.from({ length: m }, (_, j) => {
        let p = 0;
        while (j >= n[p]) j -= n[p++];
        return p;
      });
    }
    out[name] = q;
  }
  return out;
}

function grains(g, w, h, count = 7000) {
  const { data } = g.getImageData(0, 0, w, h),
    L = new Float32Array(w * h),
    at = (x, y) => {
      const i = (y * w + x) * 4;
      return ((data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255) * (data[i + 3] / 255);
    };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) L[y * w + x] = at(x, y);
  const edge = [];
  for (let x = 0; x < w; x++) edge.push(L[x], L[(h - 1) * w + x]);
  for (let y = 0; y < h; y++) edge.push(L[y * w], L[y * w + w - 1]);
  const bg = edge.sort((p, q) => p - q)[edge.length >> 1];
  let sum = 0;
  for (let i = 0; i < L.length; i++) {
    const v = Math.abs(L[i] - bg);
    sum += L[i] = v < 0.07 ? 0 : v ** 1.15 + 0.12;
  }
  const out = [],
    step = sum / count,
    big = Math.max(w, h);
  let have = step / 2,
    side = 1;
  while (side < big) side *= 2;
  for (let d = 0; d < side * side; d++) {
    let t = d,
      x = 0,
      y = 0;
    for (let s = 1; s < side; s *= 2) {
      const rx = 1 & (t >> 1),
        ry = 1 & (t ^ rx);
      if (!ry) {
        if (rx) {
          x = s - 1 - x;
          y = s - 1 - y;
        }
        [x, y] = [y, x];
      }
      x += s * rx;
      y += s * ry;
      t >>= 2;
    }
    if (x >= w || y >= h) continue;
    have += L[y * w + x];
    while (have >= step) {
      have -= step;
      out.push(((x + Math.random()) / w) * 10000, ((y + Math.random()) / w) * 10000);
    }
  }
  return Object.assign(Uint16Array.from(out), { box: [1000, (1000 * h) / w] });
}
const inks = {};
export async function fromText(el, text) {
  const r = el.getBoundingClientRect(),
    { fontWeight, fontSize, fontFamily } = getComputedStyle(el),
    font = `${fontWeight} ${fontSize} ${fontFamily}`,
    key = [text, r.width | 0, font].join();
  if (inks[key]) return inks[key];
  await document.fonts.load(font, text).catch(() => {});
  const k = Math.min(1.5, 512 / Math.max(r.width, r.height)),
    g = board(Math.ceil(r.width * k), Math.ceil(r.height * k)),
    range = document.createRange(),
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  g.scale(k, k);
  g.font = font;
  g.fillStyle = '#fff';
  while (walk.nextNode())
    for (const m of walk.currentNode.data.matchAll(/\S+/g)) {
      range.setStart(walk.currentNode, m.index);
      range.setEnd(walk.currentNode, m.index + m[0].length);
      const b = range.getClientRects()[0];
      if (b) g.fillText(m[0], b.left - r.left, b.top - r.top + g.measureText(m[0]).fontBoundingBoxAscent);
    }
  return (inks[key] = grains(g, g.canvas.width, g.canvas.height, 3300));
}
const board = (w, h) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  return c.getContext('2d', { willReadFrequently: true });
};
export async function fromImage(src) {
  const im = new Image();
  im.src = src;
  await im.decode();
  const k = 256 / Math.max(im.naturalWidth, im.naturalHeight),
    w = Math.max(8, Math.round(im.naturalWidth * k)),
    h = Math.max(8, Math.round(im.naturalHeight * k)),
    g = board(w, h);
  g.drawImage(im, 0, 0, w, h);
  return grains(g, w, h);
}
export async function fromWords(text, lines = 1) {
  const face = getComputedStyle(document.documentElement).getPropertyValue('--reem') || 'sans-serif',
    F = (s) => `600 ${s}px ${face}`;
  await document.fonts.load(F(60), text).catch(() => {});
  const rows = lines === 1 ? [text.trim()] : text.trim().split(/\s+/),
    g = board(8, 8);
  g.font = F(100);
  const wide = Math.max(...rows.map((s) => g.measureText(s).width)),
    s = Math.min(120, (240 / wide) * 100),
    w = 256,
    h = Math.ceil(rows.length * s * 1.12 + s * 0.35);
  Object.assign(g.canvas, { width: w, height: h });
  g.fillStyle = '#fff';
  g.font = F(s);
  g.textBaseline = 'alphabetic';
  if (lines !== 1) g.textAlign = 'center';
  rows.forEach((q, i) => g.fillText(q, lines === 1 ? 8 : w / 2, s * (0.98 + i * 1.12)));
  const q = grains(g, w, h, lines === 1 ? 2600 : 7000);
  if (lines === 1) {
    let left = 1e5;
    for (let i = 0; i < q.length; i += 2) left = Math.min(left, q[i]);
    for (let i = 0; i < q.length; i += 2) q[i] -= left;
  }
  return Object.assign(q, {
    ink: Math.max(...rows.map((q) => g.measureText(q).width)) / 0.256,
    size: s / 0.256,
  });
}
