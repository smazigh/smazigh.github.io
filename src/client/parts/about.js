import { road, launch } from '../flight.js';
import { turn } from '../sound.js';

export default ({ $, $$, v, pour, sand }) => {
  v.name = { cut: [455, 660], t0: -99, say: 0 };
  const cut = () => {
      v.name.say = 1;
      sand()?.wake();
    },
    speak = () => {
      cut();
      turn(true, true);
      try {
        const s = speechSynthesis,
          ar = s.getVoices().find((q) => q.lang.startsWith('ar')),
          en = !ar && s.getVoices().find((q) => q.lang.startsWith('en')),
          u = new SpeechSynthesisUtterance(ar || !en ? 'سيف' : 'safe');
        u.lang = ar?.lang || en?.lang || 'ar';
        if (ar || en) u.voice = ar || en;
        u.rate = 0.8;
        s.cancel();
        s.speak(u);
      } catch {}
    };
  try {
    speechSynthesis.getVoices();
  } catch {}
  $('.about .stage').addEventListener('click', cut);
  $('.about .say').addEventListener('click', speak);

  const r = $('.road'),
    spots = $$('.spot', r),
    texts = $$('article', r),
    sling = $('.sling', r),
    PLACES = JSON.parse(r.dataset.stops),
    real = road(PLACES);
  v.road = { wells: PLACES, path: real, secs: 17, t0: 0, fly: 0, own: 0, sel: -1, hit: 0, pull: null, head: 0 };
  const tell = (k) => {
    v.road.sel = k;
    spots.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    texts.forEach((a) => a.classList.toggle('on', +a.dataset.at === k));
    sand()?.wake();
  };
  spots.forEach((b, i) =>
    b.addEventListener('click', () => {
      if (i || !flown) tell(v.road.sel === i ? -1 : i);
      flown = false;
    }),
  );
  const home = () => {
    Object.assign(v.road, { path: real, secs: 17, own: 0, hit: 0, fly: 1, pull: null });
  };
  let from = null,
    wait = 0,
    flown = false;
  sling.addEventListener('pointerdown', (e) => {
    from = [e.clientX, e.clientY];
    flown = false;
    clearTimeout(wait);
    try {
      sling.setPointerCapture(e.pointerId);
    } catch {}
  });
  sling.addEventListener('pointermove', (e) => {
    if (!from) return;
    const k = 880 / $('.stage', r).getBoundingClientRect().width;
    let x = (e.clientX - from[0]) * k,
      y = (e.clientY - from[1]) * k;
    const d = Math.hypot(x, y),
      m = Math.min(d, 150) / (d || 1);
    if (d > 14) v.road.pull = [x * m, y * m];
  });
  sling.addEventListener('pointerup', () => {
    const p = v.road.pull;
    from = null;
    if (!p) return;
    flown = true;
    const f = launch(PLACES, -p[0] * 5.2, -p[1] * 5.2);
    Object.assign(v.road, f, { own: 1, fly: 1, pull: null, sel: -1 });
    tell(-1);
    wait = setTimeout(
      () => {
        tell(f.hit || -2);
        wait = setTimeout(() => {
          home();
          tell(-1);
        }, 7000);
      },
      f.secs * 1000 + 100,
    );
  });
  sling.addEventListener('pointercancel', () => {
    from = null;
    v.road.pull = null;
  });

  const w = $('.apart'),
    things = $$('article[data-thing]', w),
    stage = $('.stage', w),
    back = $('.back2', w);
  v.bench = { names: things.map((a) => 'part-' + a.dataset.thing), sel: -1, part: [], apart: 1, fit: 1 };
  const parts = (b) => {
    const q = sand()?.S[v.bench.names[v.bench.sel]];
    return q ? b.dataset.part.split(/, */).map((n) => q.names.indexOf(n)) : [];
  };
  const fact = (b) => {
    for (const n of $$('article.on button', w)) n.setAttribute('aria-pressed', n === b);
    v.bench.part = b ? parts(b) : [];
  };
  const fit = () => {
    const b = stage.getBoundingClientRect(),
      h = things[v.bench.sel]?.getBoundingClientRect(),
      below = h && h.left < b.right && h.right > b.left;
    v.bench.fit = !h ? 1 : below ? Math.min(1, (h.top - b.top - 48) / (b.height * 0.98)) : 0.93;
    stage.style.setProperty('--fit', v.bench.fit);
  };
  const take = (k) => {
    v.bench.sel = k;
    things.forEach((a, i) => a.classList.toggle('on', i === k));
    w.classList.toggle('deep', k >= 0);
    fact(k >= 0 ? $('button', things[k]) : null);
    fit();
    pour(true, 1);
  };
  things.forEach((a) => $$('button', a).forEach((b) => b.addEventListener('click', () => fact(b))));
  back.addEventListener('click', (e) => {
    e.stopPropagation();
    take(-1);
  });
  $$('.pick', w).forEach((b, i) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      take(i);
    }),
  );
  $('.bench', w).addEventListener('click', (e) => {
    // which part was tapped?
    if (v.bench.sel < 0) return;
    const q = sand()?.S[v.bench.names[v.bench.sel]],
      b = stage.getBoundingClientRect(),
      s = Math.min(b.width / 1000, b.height / 1080),
      x = (e.clientX - b.left - (b.width - 1000 * s) / 2) / s,
      y = (e.clientY - b.top - (b.height - 1080 * s) / 2) / s;
    let p = -1,
      d = 60 * 60;
    if (!q) return;
    for (let i = 0; i < q.part.length; i++) {
      const o = q.d[q.part[i]],
        dx = 500 + (q[i * 2] / 10 - 500 + o[0]) * 0.88 * v.bench.fit - x,
        dy = (520 + (q[i * 2 + 1] / 10 - 500 + o[1]) * 0.88) * v.bench.fit - y,
        g = dx * dx + dy * dy;
      if (g < d) {
        d = g;
        p = q.part[i];
      }
    }
    const hit = $$('article.on button', w).find((n) => parts(n).includes(p));
    if (hit) fact(hit);
    else if (p < 0) take(-1);
  });

  return {
    about: {
      sand: () => 'name',
      leave: () => {
        try {
          speechSynthesis.cancel();
        } catch {}
      },
    },
    road: {
      sand: () => 'road',
      leave: () => {
        clearTimeout(wait);
        home();
        tell(-1);
      },
    },
    apart: {
      sand: () => 'bench',
      draw: fit,
      leave: () => {
        if (v.bench.sel >= 0) {
          v.bench.sel = -1;
          v.bench.part = [];
          things.forEach((a) => a.classList.remove('on'));
          w.classList.remove('deep');
        }
      },
    },
  };
};
