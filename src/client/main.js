import sand from '../sand/engine.js';
import { ready, teach } from './pictures.js';
import career from './career.js';
import reader, { near } from './reader.js';
import back from './back.js';

const $ = (q, n = document) => n.querySelector(q),
  $$ = (q, n = document) => [...n.querySelectorAll(q)],
  body = document.body,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const glide = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

const home = $('.home'),
  work = $('.work'),
  pages = $$('main > section'),
  last = pages.at(-1);
const idOf = (n) => n.dataset.now || n.dataset.on,
  panelsOf = (n) => {
    const q = $$('.panel', n);
    return q.length ? q.map((p) => [p.dataset.panel, p]) : [[n.dataset.on, n]];
  },
  holder = (h) => pages.find((n) => panelsOf(n).some(([k]) => k === h));

let reel = 'face',
  S = null,
  G = {},
  screen = 'home',
  at = home,
  menu = false,
  reading = false,
  tap = null,
  hold = false,
  PAD = 0;
const v = {},
  spots = {},
  parts = {};
const api = {
  $,
  $$,
  v,
  glide,
  clamp,
  sand: () => S,
  pour: (...how) => pour(...how),
  hold: (f) => {
    hold = true;
    f();
    hold = false;
  },
  move: (f) => move(f),
  enter: (...a) => enter(...a),
  screen: () => screen,
  touch: () => tap,
  near,
};
const deep = career(api);
parts.work = deep.work;
parts.career = deep.career;

const FILES = import.meta.glob('./parts/*.js'),
  coming = {};
const wake = (n) => {
  const f = n?.dataset.part;
  if (f)
    return (coming[f] ||= FILES[`./parts/${f}.js`]().then(async (m) => {
      const more = await m.default(api);
      Object.assign(parts, more);
      if (screen !== 'career') for (const k in more) more[k].draw?.(G);
    }));
};

const probe = document.createElement('div');
probe.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100svh;visibility:hidden;pointer-events:none';
body.append(probe);
let stale = false,
  shape = '';
function layout() {
  const inside = screen === 'career',
    y = scrollY,
    W = body.clientWidth,
    H = probe.offsetHeight,
    big = W >= 900;
  PAD = Math.round(H * 0.7);
  G = { ...G, W, H, big, PAD };
  deep.measure(G);
  stale = inside;
  if (!inside) spread(big);
  deep.place(G);
  if (inside) scrollTo({ top: y, behavior: 'instant' });
}
function spread(big) {
  G.frac = work ? work.offsetTop / Math.max(1, last.offsetTop) : 0;
  for (const n of pages) {
    const top = n.getBoundingClientRect().top;
    for (const [id, p] of panelsOf(n)) {
      const here = (spots[id] = {});
      for (const b of $$('[data-stage]', p)) {
        const r = b.getBoundingClientRect();
        for (const k of b.dataset.stage.split(' ')) here[k] = [r.left, r.top - top + PAD, r.width, r.height];
      }
      parts[id]?.draw?.(G);
    }
    string(n);
  }
  const P = spots.home.face;
  spots.home['*'] = big ? [P[0] + 20, P[1], P[2] - 20, P[3]] : [P[0] - 10, P[1], P[2] + 20, P[3] * 0.95 - 4];
  if (!big) spots.home.dog = [P[0], P[1], P[2], P[3] * 0.84];
}
const shapeNow = () => String([G.W, G.H, spots.home.face]);

function boot(first, keep) {
  shape = shapeNow();
  const { W, H, big } = G,
    P = spots.home.face,
    long = Math.max(...pages.map((n) => n.offsetHeight), H * 1.15),
    tall = PAD + Math.min(long, H * 1.6),
    k = big ? Math.min(P[3] * 1.12, P[2] * 1.15) : P[3] * 1.19,
    old = $('#sand'),
    c = old.cloneNode(),
    from = keep && S?.key === first ? S.now : null,
    y = old.getBoundingClientRect().top;
  S?.free();
  old.replaceWith(c);
  c.style.height = tall + 'px';
  seat();
  const s = big ? H * 1.04 : Math.min(H * 0.6, W * 1.12);
  G.at = { scroll: big ? [W * 0.42, H * -0.02, s, s] : [W * 0.3, H - 84 - s, s, s] };
  G.spiral = G.at.scroll[1];
  if (menu) G.at.scroll[1] -= c.getBoundingClientRect().top;
  aim(first);
  S = sand(c, {
    v,
    W,
    H: tall,
    D: Math.min(big ? 1.5 : 2, devicePixelRatio || 1),
    N: 13000,
    R: big ? clamp(P[3] / 747, 0.7, 1.05) : clamp(P[3] / 540, 0.56, 0.74),
    ink: '#F6DDB4',
    hot: '#FF9A5A',
    O: [G.pic[0], G.pic[1] + PAD, G.pic[2], G.pic[3]],
    at: G.at,
    chart: G.chart,
    finger: big ? 56 : 28,
    F: big
      ? [k, P[0] + P[2] / 2 - k * 0.5, P[1] + P[3] - k * 0.93, 9000, P[0] - 30, 110]
      : [
          k,
          P[0] + P[2] / 2 - k * 0.522,
          P[1] - k * 0.045,
          P[1] + P[3] + k * 0.13,
          P[0] + P[2] / 2 - k * 0.54,
          k * 0.175,
        ],
    G: big ? [P[0] - 20, W + 30, 200] : [-60, W + 60, 0],
  });
  teach(S);
  S.known.chart = S.known.face = S.known.scroll = 1;
  S.begin(first, from, y - c.getBoundingClientRect().top);
}
const aim = (k) => {
  const p = spots[screen]?.[k] || spots[screen]?.['*'];
  if (p) G.at[k] = p;
  else if (k !== 'scroll') delete G.at[k];
};
const seat = () => {
  const c = $('#sand');
  c.classList.toggle('held', screen === 'career');
  c.style.top = (screen === 'career' ? 0 : at.offsetTop) - PAD + 'px';
};
const move = (f) => {
  const a = $('#sand').getBoundingClientRect().top;
  f();
  seat();
  S?.shift(a - $('#sand').getBoundingClientRect().top);
};
const want = () =>
  menu ? 'scroll' : screen === 'home' ? $('.home [aria-pressed=true]')?.dataset.sand || reel : parts[screen]?.sand();
async function pour(over, how) {
  await wake(at);
  const k = want();
  await ready(k);
  teach(S);
  if (S && want() === k && (S.key !== k || over)) {
    if (!menu) aim(k);
    S.show(k, ...(tap || [undefined, undefined]), over, how);
  }
  tap = null;
  const next = pages[pages.indexOf(at) + 1];
  if (next) wake(next)?.then(() => ready(parts[idOf(next)].sand()));
}

function enter(to, el) {
  const was = screen;
  if (was !== to) parts[was]?.leave?.();
  screen = to;
  if (el) at = el;
  body.dataset.screen = to;
  body.classList.remove('wait');
  const name = to === 'career' ? to : at.dataset.on;
  if (was !== to && to === 'home') turnTo('face');
  for (const a of $$('header nav a, #menu > a')) {
    if (a.hash === '#' + (to === 'career' ? 'work' : name)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (was === 'career') for (const k in parts) parts[k].draw?.(G);
  parts[to]?.enter?.(was, !el);
  document.title = to === 'home' ? home.dataset.title : `${to[0].toUpperCase() + to.slice(1)}, ${home.dataset.title}`;
}
function follow() {
  if (hold || menu) return;
  if (screen === 'career') return deep.follow();
  const mid = scrollY + G.H * 0.5,
    el = pages.findLast((n) => mid >= n.offsetTop) || home;
  if (el === at) return;
  move(() => enter(idOf(el), el));
  pour();
}
function go(first) {
  const h = location.hash.slice(1),
    job = deep.find(h),
    inside = job >= 0 || h === 'career',
    el = holder(h) || home,
    other = el !== home && h !== idOf(el);
  if (menu) toggle(false, true);
  if (!inside && el === home && first !== true) for (const w of words) w.setAttribute('aria-pressed', false);
  if (other) flip(el, h);
  if (first === true) {
    if (inside) deep.dive(job, true);
    else {
      enter(idOf(el), el);
      body.classList.remove('wait');
      if (el !== home) scrollTo({ top: el.offsetTop, behavior: 'instant' });
    }
    return;
  }
  if (inside) return deep.go(job);
  if (screen === 'career') {
    hold = true;
    move(() => {
      enter(idOf(el), el);
      scrollTo({ top: el.offsetTop, behavior: 'instant' });
    });
    hold = false;
    if (stale) {
      layout();
      if (shape !== shapeNow()) boot(S.key, true);
    }
    return pour();
  }
  const near = other && el === at;
  if (near) enter(h);
  scrollTo({ top: el.offsetTop, behavior: glide });
  pour(false, near ? 1 : undefined);
}
function flip(el, name) {
  el.dataset.now = name;
  for (const [k, p] of panelsOf(el)) p.classList.toggle('on', k === name);
  string(el, true);
}
function string(el, plucked) {
  const n = $('.stops', el);
  if (!n) return;
  const name = idOf(el),
    b = n.getBoundingClientRect(),
    p = $('path', n),
    w = b.width - 8,
    t0 = performance.now();
  let x = 0;
  $('svg', n).setAttribute('viewBox', `0 0 ${w} 28`);
  for (const a of $$('a', n)) {
    const r = a.getBoundingClientRect();
    if (a.hash.slice(1) === name) {
      a.setAttribute('aria-current', 'true');
      x = r.left - b.left + r.width / 2;
    } else a.removeAttribute('aria-current');
  }
  $('i', n).style.transform = `translateX(${x}px)`;
  cancelAnimationFrame(p.beat);
  (function beat() {
    const t = (performance.now() - t0) / 1000,
      a = plucked ? 13 * Math.exp(-t * 4.5) * Math.cos(t * 62) : 0;
    p.setAttribute('d', `M0 14Q${w / 2} ${14 + a} ${w} 14`);
    if (plucked && t < 1.1) p.beat = requestAnimationFrame(beat);
  })();
}
const way = () => {
  const click = (q) => ({ go: () => $(q).click() });
  if (menu) return { go: () => toggle(false) };
  if (reading) return { go: () => history.back(), page: $('.reader .read') };
  if (screen === 'career') return click('.work .back');
  return $('.apart.deep.on', at) ? click('.back2') : null;
};
back(way);
let swipe = null;
addEventListener(
  'pointerdown',
  (e) => {
    const el = e.target.closest?.('section');
    swipe =
      el === at &&
      !way() &&
      $('.stops', el || body) &&
      e.clientX > 24 &&
      !e.target.closest('.sling, .touch, .maqamat .stage, select')
        ? [e.clientX, e.clientY]
        : null;
  },
  { passive: true },
);
addEventListener('pointerup', (e) => {
  if (!swipe) return;
  const x = e.clientX - swipe[0],
    y = e.clientY - swipe[1],
    all = panelsOf(at).map(([k]) => k),
    to = all[all.indexOf(idOf(at)) - Math.sign(x)];
  if (Math.abs(x) > 56 && Math.abs(x) > 2 * Math.abs(y) && to) location.hash = to;
});

const tops = () => (screen === 'career' ? deep.stops() : pages.map((n) => n.offsetTop));
let seen = 0,
  size = 0,
  stepped = -1e4;
addEventListener(
  'wheel',
  (e) => {
    if (menu || reading || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const dir = Math.sign(e.deltaY),
      d = Math.abs(e.deltaY),
      quiet = e.timeStamp - seen > 140,
      harder = d > size * 1.5 && d > 12,
      notch = d >= 100 && d === size,
      y = scrollY;
    seen = e.timeStamp;
    size = d;
    if (
      screen !== 'career' &&
      (dir > 0 ? at.offsetTop + at.offsetHeight - y - innerHeight > 4 : y - at.offsetTop > 4) &&
      e.timeStamp - stepped > 650
    )
      return;
    e.preventDefault();
    if (e.timeStamp - stepped < 650 || !(quiet || harder || notch)) return;
    const to = dir > 0 ? tops().find((t) => t > y + 4) : tops().findLast((t) => t < y - 4);
    if (to === undefined) {
      if (dir > 0) parts[screen]?.push?.();
      stepped = e.timeStamp;
      return;
    }
    stepped = e.timeStamp;
    scrollTo({ top: to, behavior: glide });
  },
  { passive: false },
);

const FILM = $('.now button[data-sand]', home)?.dataset.sand,
  picked = () => $('.home [aria-pressed=true]');
function turnTo(k) {
  reel = k;
  for (const b of $$('.now button[data-sand]')) b.classList.toggle('lit', k === FILM);
}
function alternate() {
  if (!FILM || !S || menu || reading || screen !== 'home' || picked() || S.key !== reel) return;
  if (reel === 'face' ? S.shown > 3 : S.ended) {
    turnTo(reel === 'face' ? FILM : 'face');
    pour();
  }
}

addEventListener('scroll', follow, { passive: true });
addEventListener('hashchange', go);
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]');
  if (a && a.hash === (location.hash || '#home')) {
    e.preventDefault();
    go();
  }
});

let turn = 0,
  filled = -1;
const wound = $('#spin .wound'),
  coil = $('#spin svg');
(function spin() {
  alternate();
  const p =
      screen === 'career'
        ? G.frac + clamp(scrollY / deep.length, 0, 1) / (pages.length - 1)
        : clamp(scrollY / Math.max(1, last.offsetTop), 0, 1),
    to = p * 720 + (menu ? -540 : 0);
  const d = to - turn;
  if (Math.abs(d) > 0.05) {
    turn += d * 0.16;
    coil.style.transform = `rotate(${turn.toFixed(1)}deg)`;
  }
  if (p !== filled) {
    filled = p;
    wound.setAttribute('stroke-dasharray', `${(clamp(p, 0, 1) * 100).toFixed(1)} 100`);
    wound.style.opacity = p < 0.004 ? 0 : 1;
  }
  requestAnimationFrame(spin);
})();

const spot = (e) => {
  const r = $('#sand').getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};
addEventListener(
  'pointerdown',
  (e) => {
    tap = spot(e);
    S?.point(...tap);
  },
  { passive: true },
);
addEventListener('pointermove', (e) => S?.point(...spot(e)), { passive: true });
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, () => S?.away(), { passive: true });
const words = $$('.home button[data-sand]'),
  press = (k) => {
    if (!k) turnTo('face');
    for (const w of words) w.setAttribute('aria-pressed', w.dataset.sand === k);
    const r = $('.pic', at).getBoundingClientRect();
    if (k && r.bottom < innerHeight * 0.3) scrollTo({ top: at.offsetTop, behavior: glide });
    pour();
  };
for (const w of words)
  w.addEventListener('click', () => press(w.getAttribute('aria-pressed') === 'true' ? '' : w.dataset.sand));
for (const n of $$('.pic')) n.addEventListener('click', () => press(''));

const read = (on) => {
  reading = v.asleep = on;
  body.classList.toggle('reading', on);
  $('main').inert = on;
  S?.wake();
};
reader({
  onOpen: () => read(true),
  onClose: () => read(false),
  where: () => (screen === 'home' ? '' : screen === 'career' ? location.hash || '#career' : '#' + screen),
});

function toggle(on, quiet) {
  if (on === menu) return;
  if (on) G.at.scroll[1] = G.spiral - $('#sand').getBoundingClientRect().top;
  menu = on;
  v.asleep = reading && !on;
  $('#menu').hidden = !on;
  body.classList.toggle('menu', on);
  $('#spin').setAttribute('aria-expanded', on);
  body.style.overflow = on ? 'hidden' : '';
  if (!quiet) pour();
  if (on) $('#menu a').focus({ preventScroll: true });
}
$('#spin').addEventListener('click', () => toggle(!menu));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu) {
    toggle(false);
    $('#spin').focus();
  }
});

layout();
go(true);
layout();
await wake(at);
const first = want();
await ready(first);
boot(first);
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
idle(() => ['gpu', 'violin'].forEach(ready));
for (const e of ['scroll', 'pointerdown', 'keydown'])
  addEventListener(e, () => idle(() => pages.forEach(wake)), { once: true, passive: true });
let wait = 0,
  moved = 0;
addEventListener('scroll', () => (moved = performance.now()), { passive: true });
const fits = () => probe.offsetHeight === G.H && body.clientWidth === G.W,
  typing = () => body.clientWidth === G.W && document.activeElement?.matches('input');
function refit() {
  clearTimeout(wait);
  if (fits() || typing()) return;
  wait = setTimeout(async () => {
    if (performance.now() - moved < 100) return refit();
    const k = want(),
      same = body.clientWidth === G.W;
    await ready(k);
    if (screen !== 'career' && at.offsetHeight < innerHeight + 5) scrollTo({ top: at.offsetTop, behavior: 'instant' });
    layout();
    boot(k, same);
  }, 120);
}
new ResizeObserver(refit).observe(probe);
addEventListener('resize', refit);
addEventListener('focusout', refit);
document.fonts.ready.then(() => {
  layout();
  if (S && shape !== shapeNow()) boot(want());
  else aim(want());
});
