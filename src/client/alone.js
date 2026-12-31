import sand from '../sand/engine.js';
import { ready, teach } from './pictures.js';

export async function alone(el) {
  const first = el.dataset.sand,
    c = el.querySelector('canvas'),
    units = [...el.parentNode.querySelectorAll('.units li')],
    page = el.closest('.reader'),
    box = page || document.scrollingElement,
    gone = new AbortController(),
    on = { passive: true, signal: gone.signal };
  await ready(first);
  let S = null,
    size = '';
  const start = () => {
    const W = el.clientWidth,
      H = el.clientHeight,
      k = S?.key || first,
      from = S?.now;
    if (!H || size === `${W} ${H}`) return;
    const same = size.startsWith(`${W} `);
    size = `${W} ${H}`;
    S?.free();
    S = sand(c, {
      v: {},
      W,
      H,
      D: Math.min(2, devicePixelRatio || 1),
      N: 11000,
      R: Math.min(1.05, Math.max(0.6, H / 480)),
      ink: '#F6DDB4',
      hot: '#FF9A5A',
      O: [0, 8, W, H - 16],
      finger: 34,
      F: [1, 0, 0],
      G: [-60, W + 60, 0],
    });
    teach(S);
    S.begin(k, same && from);
  };
  start();
  const fit = new ResizeObserver(start);
  fit.observe(el);
  const at = (e) => {
    const r = c.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  for (const n of ['pointerdown', 'pointermove']) el.addEventListener(n, (e) => S.point(...at(e)), on);
  for (const n of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(n, () => S.away(), on);
  const seen = new IntersectionObserver(([q]) => {
    c.hidden = !q.isIntersecting;
  });
  seen.observe(el);

  let now = -1;
  const pass = async () => {
    const p = box.scrollTop / Math.max(1, box.scrollHeight - box.clientHeight),
      a = units[0].getBoundingClientRect(),
      z = units.at(-1).getBoundingClientRect(),
      y = a.top + a.height / 2 + (z.top + z.height / 2 - a.top - a.height / 2) * p,
      i = Math.max(
        0,
        units.findIndex((u) => u.getBoundingClientRect().bottom > y),
      );
    if (i === now) return;
    now = i;
    units.forEach((u, k) => u.classList.toggle('now', k === i));
    const k = units[i].dataset.sand;
    await ready(k);
    if (now !== i || gone.signal.aborted) return;
    teach(S);
    S.show(k, undefined, undefined, false, 1);
  };
  if (units.length) {
    (page || window).addEventListener('scroll', pass, on);
    pass();
  }
  return () => {
    gone.abort();
    seen.disconnect();
    fit.disconnect();
    S.free();
  };
}
