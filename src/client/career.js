import { did } from './count.js';
import { pluck } from './sound.js';
const NOTES = [196, 246.94, 293.66, 392, 440, 587.33, 659.25, 783.99],
  STEP = 300;

export default ({ $, $$, glide, clamp, pour, hold, move, enter, screen }) => {
  const work = $('.work'),
    body = document.body;
  if (!work) return { measure() {}, place() {}, find: () => -1, follow() {}, length: 1, stops: () => [0] };
  const names = work.dataset.names.split(','),
    jobs = $$('article', work).map((el) => ({
      el,
      id: el.dataset.id,
      sand: el.dataset.sand,
      fields: el.dataset.fields.split(' ').map(Number),
    })),
    picks = $$('.picks button', work),
    last = jobs.length - 1;
  let now = 0,
    L = {},
    settle = 0;

  function measure(G) {
    const { W, H, big, PAD } = G,
      n = jobs.length,
      f1 = Math.max(1, names.length - 1);
    const c = big
      ? {
          X: clamp(W * 0.164, 170, 236),
          D: clamp((W * 0.2915) / f1, 48, 84),
          T: 262,
          R: clamp((H - 322) / n, 44, 82),
          pad: 22,
          k: 1.6,
        }
      : { X: 112, D: (W - 145) / f1, T: 166, R: clamp((H - 501) / n, 44, 52), pad: 14, k: 1 };
    const l = big
        ? { x: 92, y: 262, d: (H - 336) / last, s: 54 }
        : { x: 37, y: 170, d: Math.max(62, (H - 220) / last), s: 40 },
      end = c.T + c.R * n;
    L = { big, c, l };
    const words = Math.max(212, Math.min(H * 0.49, H - 382));
    G.pic = big ? [W * 0.479, 96, W * 0.521 - 60, H - 150] : [82, 122, W - 94, words - 138];
    const set = (k, v) => body.style.setProperty(k, v + 'px');
    set('--panel', big ? c.T + 24 : end + 17);
    set('--text', big ? Math.min(330, H * 0.37) : words);
    set('--split', Math.max(c.X + c.D * f1 + 90, W * 0.57));
    set('--h', big ? Math.max(H, end + 50) : Math.max(H, end + 272));
    work.style.height = 'auto';
    const x = (f) => c.X + f * c.D,
      y = (i) => c.T + c.R * (i + 0.5),
      dots = [];
    jobs.forEach((j, i) => j.fields.forEach((v, f) => v && dots.push([x(f), y(i), (3 + v * 1.8) * c.k])));
    $('.chart').innerHTML =
      names
        .map(
          (n, f) => `<span style="left:${x(f)}px;top:${c.T - 7}px;translate:0 -100%">${n.replace(' ', '<br>')}</span>`,
        )
        .join('') +
      `<svg width="${W}" height="${end + 4}"><g stroke="#D3AE8B" stroke-opacity=".4" stroke-width="1.5">${Array.from({ length: n + 1 }, (_, i) => `<path d="M${x(0) - c.pad} ${c.T + i * c.R}H${x(f1) + c.pad}"/>`).join('')}</g><g stroke="#F6DDB4" stroke-opacity=".75">${names.map((_, f) => `<path d="M${x(f)} ${c.T}V${end}" stroke-width="${(3.4 - f * 0.42) * (big ? 1.5 : 1)}"/>`).join('')}</g>${dots.map((d) => `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="#F6DDB4"/>`).join('')}${names.map(() => `<g class="f"><circle r="${big ? 27 : 16}" fill="#FF9A5A"/></g>`).join('')}</svg>`;
    G.chart = { X0: c.X, DX: c.D, T: c.T + PAD, RH: c.R, dots: dots.map(([a, b, r]) => [a, b + PAD, r]) };
    const top = l.y - 40,
      bottom = l.y + l.d * last,
      s = l.s;
    for (const p of $$('.cord .all, .cord .done')) p.setAttribute('d', `M${l.x} ${top}V${bottom}`);
    $('.cord .done').style.transformOrigin = `${l.x}px ${top}px`;
    L.top = top;
    L.bottom = bottom;
    $('.cord g path').setAttribute(
      'd',
      `M${l.x - s * 0.5 - 3} 0A${s * 0.5 + 3} ${s * 0.5 + 3} 0 0 0 ${l.x - s * 0.3} ${s * 0.44}L${l.x} ${s * 0.98}L${l.x + s * 0.3} ${s * 0.44}A${s * 0.5 + 3} ${s * 0.5 + 3} 0 0 0 ${l.x + s * 0.5 + 3} 0Z`,
    );
  }
  function place() {
    const deep = screen() === 'career',
      { c, l, big } = L;
    work.style.height = deep ? `calc(100svh + ${STEP * last}px)` : 'auto';
    picks.forEach((b, i) => {
      const s = big ? 54 : 38,
        w = b.firstElementChild.classList.contains('kit') ? s * 1.5 : s,
        x = deep ? l.x - w / 2 : big ? 56 : 20,
        h = deep ? 48 : c.R,
        y = deep ? l.y + i * l.d : c.T + c.R * (i + 0.5);
      b.style.height = h + 'px';
      b.style.width = deep ? w + 'px' : c.X + c.D * (names.length - 1) + c.pad - x + 'px';
      b.style.transform = `translate(${x}px, ${y - h / 2}px)`;
    });
    mark();
    line(now);
  }
  const line = (v) => {
    const y = L.l.y + clamp(v, 0, last) * L.l.d;
    $('.cord .done').style.transform = `scaleY(${(y - L.top) / (L.bottom - L.top)})`;
    $('.cord g').style.transform = `translateY(${y}px)`;
  };
  const mark = () => {
    jobs.forEach((j, i) => {
      j.el.classList.toggle('on', i === now);
      picks[i].classList.toggle('on', i === now);
      picks[i].setAttribute('aria-pressed', i === now);
    });
    const f = jobs[now].fields,
      { c } = L;
    $$('.chart .f').forEach((n, i) => {
      n.style.transform = `translate(${c.X + i * c.D}px, ${c.T + c.R * (now + 0.5)}px) scale(${f[i] ? 0.4 + f[i] * 0.2 : 0})`;
    });
    $$('.chart span').forEach((n, i) => n.classList.toggle('on', !!f[i]));
  };
  const down = (i) => scrollTo({ top: i * STEP, behavior: glide });
  function follow() {
    const v = clamp(scrollY / STEP, 0, last),
      i = Math.round(v);
    line(v);
    if (i !== now) {
      now = i;
      mark();
      pour();
    }
  }
  function dive(i, quiet) {
    did('career', 'Career deep dive opened');
    hold(() =>
      move(() => {
        if (i >= 0) now = i;
        enter('career', work);
        scrollTo({ top: now * STEP, behavior: 'instant' });
      }),
    );
    line(now);
    if (!quiet) pour();
  }
  function go(i) {
    if (screen() === 'career') return i >= 0 ? down(i) : pour();
    const off = work.getBoundingClientRect().top;
    if (screen() !== 'work' || Math.abs(off) < 3 || glide === 'instant') return dive(i);
    scrollTo({ top: work.offsetTop, behavior: 'smooth' });
    setTimeout(() => dive(i), Math.min(420, 120 + Math.abs(off) * 2));
  }
  picks.forEach((b, i) =>
    b.addEventListener('click', () => {
      if (screen() === 'career') return down(i);
      now = i;
      mark();
      jobs[i].fields.forEach((v, f) => v && setTimeout(() => pluck(NOTES[f], 0.08 + v * 0.035), f * 45));
    }),
  );
  jobs.forEach((_, i) => {
    const n = document.createElement('i');
    n.className = 'halt';
    n.style.top = i * STEP + 'px';
    work.append(n);
  });
  const show = () => {
    if (L.c) place();
  };
  return {
    measure,
    place,
    follow,
    dive,
    go,
    find: (h) => jobs.findIndex((j) => j.id === h),
    length: STEP * last,
    stops: () => jobs.map((_, i) => i * STEP),
    work: {
      sand: () => 'chart',
      enter: (was) => {
        show();
        clearTimeout(settle);
        if (was !== 'work') {
          body.classList.add('wait');
          settle = setTimeout(() => body.classList.remove('wait'), 950);
        }
      },
      leave: () => clearTimeout(settle),
    },
    career: {
      sand: () => jobs[now].sand,
      enter: show,
      leave: () => {
        work.style.height = 'auto';
      },
    },
  };
};
