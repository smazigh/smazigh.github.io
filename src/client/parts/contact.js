import { words } from '../pictures.js';

export default async ({ $, $$, v, sand }) => {
  const el = $('.contact'),
    links = $$('.links a', el),
    hi = $('.hi', el),
    packet = $('.packet', el),
    said = $('.said', el),
    HOP = 1250,
    GAP = 1500;
  let busy = false;
  v.greet = {
    box: [100, 100],
    x1: 10,
    x2: 90,
    y: 40,
    wide: 26,
    tall: 34,
    step: 0,
    t0: 0,
    open: 0,
    hum: 0,
    hop: HOP / 1000,
    rows: [],
    of: [0],
  };
  const ink = await Promise.all(links.map((a, i) => words(`word-${i}`, a.textContent)));
  const lock = (on) =>
    links.forEach((a) => {
      if (on) {
        a.tabIndex = -1;
        a.setAttribute('aria-disabled', 'true');
      } else {
        a.removeAttribute('tabindex');
        a.removeAttribute('aria-disabled');
      }
    });
  lock(true);
  links.forEach((a) =>
    a.addEventListener('click', (e) => {
      if (v.greet.step < 4) {
        e.preventDefault();
        shake();
      }
    }),
  );
  const hop = (s) => {
    v.greet.step = s;
    v.greet.t0 = sand() ? sand().time : 0;
    sand()?.wake();
    packet.textContent = ['SYN', 'SYN ACK', 'ACK'][s - 1];
    packet.className = 'packet go' + s;
    const g = v.greet,
      a = g.x1,
      b = g.x2,
      [from, to] = s === 2 ? [b, a] : [a, b];
    packet.animate(
      [
        { transform: `translate(${from}px) translate(-50%)`, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { opacity: 1, offset: 0.85 },
        { transform: `translate(${to}px) translate(-50%)`, opacity: 0 },
      ],
      { duration: HOP },
    );
  };
  function shake() {
    if (busy || v.greet.step > 3) return;
    busy = true;
    hi.disabled = true;
    el.classList.add('busy');
    [1, 2, 3].forEach((s, i) => setTimeout(() => hop(s), i * GAP));
    setTimeout(
      () => {
        v.greet.step = 4;
        v.greet.hum = 1;
        sand()?.wake();
        busy = false;
        lock(false);
        el.classList.replace('busy', 'linked');
        said.textContent = el.dataset.connected ?? '';
        for (const a of links) if (a.dataset.mail) a.href = atob(a.dataset.mail);
      },
      2 * GAP + HOP,
    );
  }
  hi.addEventListener('click', shake);
  $('.rope', el).addEventListener('click', () => {
    if (v.greet.step > 3) {
      v.greet.hum = 1;
      sand()?.wake();
    } else shake();
  });
  return {
    contact: {
      sand: () => 'greet',
      draw: ({ big }) => {
        const s = $('.stage', el).getBoundingClientRect(),
          rope = $('.rope', el).getBoundingClientRect(),
          g = v.greet;
        g.box = [s.width, s.height];
        g.x1 = rope.left - s.left + 12;
        g.x2 = rope.right - s.left - 12;
        g.y = rope.top - s.top + rope.height / 2;
        g.wide = rope.width * 0.055;
        g.tall = big ? 52 : 34;
        const room = $('.links', el).getBoundingClientRect(),
          H = room.height / links.length,
          F = Math.min(H * 0.92, (room.width - 8) / Math.max(...ink.map((q) => q.ink / q.size)), 190);
        g.rows = links.map((a, i) => {
          const k = F / ink[i].size,
            w = ink[i].ink * k,
            h = ink[i].box[1] * k;
          Object.assign(a.style, { top: i * H + 'px', height: H + 'px', width: Math.max(w + 16, 88) + 'px' });
          return [`word-${i}`, room.left - s.left, room.top - s.top + (i + 0.5) * H - h * 0.435, k, w, h];
        });
        g.of = links.flatMap((_, i) => Array(Math.max(1, Math.round((ink[i].ink / ink[i].size) * 2))).fill(i));
      },
    },
  };
};
