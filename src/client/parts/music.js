import { notes } from '../../lib/notes.js';
import { bow, hush, turn as setSound, violin } from '../sound.js';

const TUNINGS = { w: [0, 14, 28, 42], o: [0, 14, 24, 38] },
  NAMES = { w: 'GDAE', o: 'GDGD' },
  FIGURE = { 0: 0, 14: 1, 24: 2, 28: 3, 38: 4, 42: 5 };
const same = (a, b) => (a - b) % 24 === 0;

export default ({ $, $$, v, pour, sand, still }) => {
  const el = $('.music'),
    wheel = $('.maqamat'),
    scales = JSON.parse($('.scales', wheel).textContent),
    all = scales.flatMap(([family, list]) =>
      list.map(([name, ar, first, steps, down]) => ({ family, name, ar, notes: notes(first, steps), down })),
    );
  let way = 'w',
    ang = 0,
    last = -1,
    now = 0,
    run = [],
    size = {};

  const tune = (k) => {
    if (k === way) return;
    way = k;
    document.body.dataset.way = k;
    ang += k === 'o' ? 540 : -540;
    for (const p of $$('[data-peg]')) p.style.transform = `rotate(${ang}deg)`;
    v.wheel.strings = TUNINGS[k];
    v.wheel.way = k === 'o' ? 1 : 0;
    show();
    $$('.letters button', el).forEach((b, i) => {
      b.firstChild.textContent = NAMES[k][i];
    });
    if (last > 1) string(last);
    sand()?.wake();
  };
  for (const b of $$('[data-tune]')) b.addEventListener('click', () => tune(b.dataset.tune));
  for (const b of $$('.peg')) b.addEventListener('click', () => tune(way === 'w' ? 'o' : 'w'));

  v.plate = { mode: 0, amp: 0 };
  const svg = $('.lines', el),
    touch = $('.touch', el),
    letters = $$('.letters button', el);
  function string(i) {
    const q = TUNINGS[way][i];
    last = i;
    hush();
    bow(q, 1.3, 0.55);
    v.plate.mode = FIGURE[q];
    v.plate.amp = 1;
    pour(true, 2);
    const p = $$('path', svg)[i],
      [x0, x1, h] = size.at[i],
      t0 = performance.now(),
      mx = (x0 + x1) / 2;
    letters.forEach((b, k) => b.classList.toggle('on', k === i));
    $$('path', svg).forEach((n, k) => n.classList.toggle('on', k === i));
    cancelAnimationFrame(p.beat);
    (function beat() {
      const t = (performance.now() - t0) / 1000,
        a = 11 * Math.exp(-t * 2.6);
      p.setAttribute('d', `M${x0} 0Q${mx + a * 2 * Math.cos(t * (58 + i * 17))} ${h / 2} ${x1} ${h}`);
      if (t < 1.8) p.beat = requestAnimationFrame(beat);
    })();
  }
  letters.forEach((b, i) => b.addEventListener('click', () => string(i)));
  const near = (e) => {
    const r = touch.getBoundingClientRect(),
      y = (e.clientY - r.top) / r.height,
      x = e.clientX - r.left;
    let k = -1,
      d = 26;
    size.at.forEach(([x0, x1], i) => {
      const q = Math.abs(x0 + (x1 - x0) * y - x);
      if (q < d) {
        d = q;
        k = i;
      }
    });
    return k;
  };
  let held = false,
    over = -1;
  touch.addEventListener('pointerdown', (e) => {
    held = true;
    over = near(e);
    if (over >= 0) string(over);
  });
  touch.addEventListener('pointermove', (e) => {
    if (!held) return;
    const i = near(e);
    if (i >= 0 && i !== over) {
      over = i;
      string(i);
    }
  });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave'])
    touch.addEventListener(n, () => {
      held = false;
    });

  const slots = all.length + scales.length * 1.2,
    turn = [];
  let s = 0;
  all.forEach((q, i) => {
    if (i && all[i - 1].family !== q.family) s += 1.2;
    turn.push((s++ / slots) * 2 * Math.PI);
  });
  const dots = [];
  all.forEach((q, i) =>
    q.notes.forEach((n, k) => {
      const w = TUNINGS.w.some((g) => same(g, n.q)),
        o = TUNINGS.o.some((g) => same(g, n.q));
      dots.push(turn[i], n.q, w && o ? 4 : w ? 2 : o ? 3 : 1, i, k);
    }),
  );
  v.wheel = {
    dots: Float32Array.from(dots),
    sel: 0,
    note: -1,
    turn: Math.PI / 2,
    to: Math.PI / 2,
    way: 0,
    mix: 0,
    amp: 0,
    strings: TUNINGS.w,
    rad: [...TUNINGS.w],
    ring: [0, 0, 0, 0],
  };
  const list = $('select', wheel),
    row = $('.notes', wheel),
    stage = $('.stage', wheel),
    play = $('.play', wheel);
  const BEND = { '-2': 'flat', '-1': 'half-flat', 1: 'half-sharp', 2: 'sharp' },
    SAY = { '-2': ' flat', '-1': ' half flat', 1: ' half sharp', 2: ' sharp', 0: '' };
  function show() {
    const q = all[now],
      open = TUNINGS[way];
    list.value = now;
    $('.ar', wheel).textContent = q.ar;
    row.innerHTML = q.notes
      .map(
        (n) =>
          `<button type="button" aria-label="${n.letter}${SAY[n.bend]}"${open.some((g) => same(g, n.q)) ? ' class="rings"' : ''}>${n.letter}${n.bend ? `<svg viewBox="-2 0 14 23" width="11" height="18" aria-hidden="true"><use href="#${BEND[n.bend]}"/></svg>` : ''}</button>`,
      )
      .join('');
    $$('button', row).forEach((b, i) =>
      b.addEventListener('click', () => {
        stop();
        sound(i, 0.8);
      }),
    );
    for (const b of $$('[data-tune]'))
      $$('b', b).forEach((c, i) =>
        c.classList.toggle('no', !q.notes.some((n) => same(TUNINGS[b.dataset.tune][i], n.q))),
      );
  }
  const choose = (i) => {
    now = v.wheel.sel = (i + all.length) % all.length;
    let d = Math.PI / 2 - turn[now] - v.wheel.to;
    d -= Math.round(d / 2 / Math.PI) * 2 * Math.PI;
    v.wheel.to += d;
    v.wheel.note = -1;
    show();
    sand()?.wake();
  };
  function sound(i, len) {
    const n = all[now].notes[i];
    bow(n.q, len, 0.5);
    v.wheel.note = i;
    v.wheel.amp = 1;
    TUNINGS[way].forEach((g, k) => {
      if (same(g, n.q)) {
        v.wheel.ring[k] = 1;
        if (g !== n.q) bow(g, len + 0.5, 0.07);
      }
    });
    $$('button', row).forEach((b, k) => b.classList.toggle('on', k === i));
  }
  const stop = () => {
    run.forEach(clearTimeout);
    run = [];
    hush();
    v.wheel.note = -1;
    $$('button', row).forEach((b) => b.classList.remove('on'));
    play.setAttribute('aria-label', 'Play');
    wheel.classList.remove('playing');
  };
  async function start() {
    stop();
    wheel.classList.add('playing');
    play.setAttribute('aria-label', 'Stop');
    const mine = now;
    await violin();
    if (mine !== now || !wheel.classList.contains('playing')) return;
    const q = all[now],
      up = q.notes.map((_, i) => i),
      way1 = [...up, ...(q.down || [...up].reverse()).slice(1)],
      B = 440;
    way1.forEach((i, k) =>
      run.push(
        setTimeout(
          () => sound(i, k === way1.length - 1 ? 1.4 : i === up.length - 1 ? 0.6 : 0.4),
          k * B + (k >= up.length ? 200 : 0),
        ),
      ),
    );
    run.push(setTimeout(stop, way1.length * B + 2000));
  }
  list.addEventListener('change', () => {
    stop();
    choose(+list.value);
    start();
  });
  play.addEventListener('click', () => {
    if (wheel.classList.contains('playing')) return stop();
    setSound(true, true);
    start();
  });
  const angle = (e) => {
    const r = stage.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    return [Math.atan2(y, x), Math.hypot(x, y) / r.width];
  };
  let grab = null;
  const at = (a) => {
    let k = 0,
      d = 9;
    turn.forEach((w, i) => {
      let q = Math.abs(w + a - Math.PI / 2) % (2 * Math.PI);
      q = Math.min(q, 2 * Math.PI - q);
      if (q < d) {
        d = q;
        k = i;
      }
    });
    return k;
  };
  stage.addEventListener('pointerdown', (e) => {
    const [a, r] = angle(e);
    grab = r < 0.5 && r > 0.09 ? { a, from: v.wheel.to, moved: 0 } : null;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!grab) return;
    let d = angle(e)[0] - grab.a;
    d -= Math.round(d / 2 / Math.PI) * 2 * Math.PI;
    if (Math.abs(d) < 0.05 && !grab.moved) return;
    if (!grab.moved) {
      grab.moved = 1;
      stop();
    }
    const to = grab.from + d,
      i = at(to);
    if (i !== now) {
      choose(i);
    }
    v.wheel.to = to;
  });
  const drop = (e) => {
    if (!grab) return;
    const g = grab;
    grab = null;
    if (g.moved) {
      choose(now);
      if (e.type === 'pointerup') start();
    } else if (e.type === 'pointerup') {
      stop();
      choose(at(v.wheel.turn + Math.PI / 2 - angle(e)[0]));
      start();
    }
  };
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, drop);
  stage.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') drop(e);
  });
  choose(
    Math.max(
      0,
      all.findIndex((q) => q.name === 'Bayati'),
    ),
  );
  v.wheel.turn = v.wheel.to;

  return {
    music: {
      sand: () => 'plate',
      leave: hush,
      draw: () => {
        const r = touch.getBoundingClientRect(),
          W = r.width,
          h = r.height,
          x = letters.map((b) => {
            const q = b.getBoundingClientRect();
            return q.left + q.width / 2 - r.left;
          });
        size.at = x.map((q, i) => [W / 2 + (i - 1.5) * W * 0.042, q, h]);
        const f = matchMedia('(min-width: 900px)').matches ? 1.6 : 1;
        svg.setAttribute('viewBox', `0 0 ${W} ${h}`);
        svg.innerHTML = size.at
          .map(([a, b], i) => `<path d="M${a} 0L${b} ${h}" stroke-width="${(3.6 - i * 0.72) * f}"/>`)
          .join('');
      },
    },
    maqamat: { sand: () => 'wheel', leave: stop },
  };
};
