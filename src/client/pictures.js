import where from '../sand/pictures/index.js';
import home from '../sand/pictures/home.js';
import { load, fromImage, fromWords } from './shapes.js';

const FILES = import.meta.glob(['../sand/pictures/*.js', '!../sand/pictures/{home,index}.js']);
const shapes = {},
  taught = { home },
  known = new WeakMap(),
  coming = {};

export function teach(S) {
  if (!S) return;
  const has = known.get(S) || known.set(S, new Set()).get(S);
  for (const [k, fn] of Object.entries(taught))
    if (!has.has(k)) {
      S.add(fn);
      has.add(k);
    }
  Object.assign(S.S, shapes);
}
export const ready = (k) =>
  (coming[k] ||= (k.startsWith('own:') ? own(k) : named(k)).catch((e) => {
    delete coming[k];
    throw e;
  }));
async function named(k) {
  const [file, cloud] = where[k];
  await Promise.all([
    taught[file] || FILES[`../sand/pictures/${file}.js`]().then((m) => (taught[file] = m.default)),
    cloud && load(cloud).then((q) => Object.assign(shapes, q)),
  ]);
}
async function own(k) {
  const el = document.querySelector(`[data-sand="${CSS.escape(k)}"]`),
    q = await (el.dataset.image ? fromImage(el.dataset.image) : fromWords(el.dataset.words, 0));
  shapes[k] = q;
  const { photo } = await import('../sand/pictures/photo.js');
  taught[k] = photo(k, q.box);
}
export async function words(k, text) {
  const q = await fromWords(text);
  shapes[k] = q;
  return q;
}
