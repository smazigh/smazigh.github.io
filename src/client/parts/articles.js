import { root } from '../root.js';
import { fromText } from '../shapes.js';

const pattern = (term) => {
  try {
    return new RegExp(term, 'gi');
  } catch {
    return new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  }
};
const find = (re, s) => [...s.matchAll(re)].filter((m) => m[0]);
const marked = (s, found) => {
  const out = [];
  let at = 0;
  for (const m of found) {
    out.push(s.slice(at, m.index), Object.assign(document.createElement('mark'), { textContent: m[0] }));
    at = m.index + m[0].length;
  }
  return [...out, s.slice(at)];
};

export default ({ $, $$, v, sand, pour, screen, near }) => {
  const el = $('.articles'),
    list = $('ol', el),
    field = $('input', el),
    clear = $('.clear', el),
    older = $('.older', el),
    words = $$('.cues button', el),
    book = (v.titles = { rows: [] }),
    rows = $$('li', list).map((li, i) => {
      const days = Math.max(0, Date.now() - new Date($('time', li).dateTime)) / 864e5;
      return {
        li,
        i,
        strong: $('strong', li),
        title: $('strong', li).textContent,
        side: $('small span', li),
        length: $('small span', li).textContent,
        hit: $('.hit', li),
        age: Math.min(0.6, 0.08 + 0.42 * Math.sqrt(days / 365)),
        n: 0,
      };
    });
  let text,
    term = '',
    order = rows,
    from = 0,
    shown = 0,
    pad = 0,
    big = false,
    turn = 0,
    wait = 0;

  async function show(flow) {
    const mine = ++turn,
      none = term && !order.length;
    if (!list.clientWidth) return;
    if (!none) {
      for (const r of rows) r.li.hidden = true;
      shown = 0;
      for (const r of order.slice(from)) {
        r.li.hidden = false;
        r.li.style.order = shown;
        if (shown && r.li.offsetTop + r.li.offsetHeight > list.clientHeight) {
          r.li.hidden = true;
          break;
        }
        shown++;
      }
    }
    list.classList.toggle('none', none);
    const left = order.length - from - shown;
    older.hidden = none || (!from && left <= 0);
    older.textContent = left <= 0 ? 'Back' : term ? `${left} more` : 'Older';
    const top = el.getBoundingClientRect().top - pad,
      seen = none ? book.rows.map((q) => q.r) : order.slice(from, from + shown),
      next = await Promise.all(
        seen.map(async (r) => {
          const b = r.strong.getBoundingClientRect(),
            ink = await fromText(r.strong, r.title);
          return {
            r,
            ink,
            k: b.width / 10000,
            x: b.left,
            y: b.top - top,
            size: big ? 0.95 : 0.8,
            far: big ? 1.7 : 1,
            seed: r.i * 1.7,
            worn: r.worn ?? r.age,
            to: none ? 2 : term ? 0.02 : r.age,
          };
        }),
      );
    if (mine !== turn) return;
    for (const q of next) {
      q.r.worn = q.to;
      q.r.li.style.setProperty('--left', none ? 0 : Math.max(0.34, 1 - 1.3 * q.to).toFixed(2));
    }
    book.rows = next;
    if (screen() === 'articles') {
      el.classList.add('sandy');
      for (const r of seen) near($('a', r.li).href);
    }
    if (flow && screen() === 'articles') pour(true, 1);
    else sand()?.wake();
  }

  async function grep(t) {
    term = t.trim();
    from = 0;
    for (const w of words) w.setAttribute('aria-pressed', w.textContent.trim() === term);
    clear.hidden = !term;
    const lines = term ? await load() : [];
    if (t.trim() !== term) return;
    const re = term && pattern(term);
    for (const r of rows) {
      const inTitle = term ? find(re, r.title) : [],
        said = term ? (lines[r.i] ?? []).map((s) => [s, find(re, s)]).filter(([, m]) => m.length) : [];
      r.n = inTitle.length + said.reduce((n, [, m]) => n + m.length, 0);
      r.side.textContent = term ? r.n : r.length;
      r.strong.replaceChildren(...marked(r.title, inTitle));
      r.hit.replaceChildren();
      if (said[0]) {
        let [s, m] = said[0];
        const cut = m[0].index > 44 ? s.indexOf(' ', m[0].index - 34) + 1 : 0;
        if (cut) [s, m] = [s.slice(cut), find(re, s.slice(cut))];
        r.hit.append(cut ? '… ' : '', ...marked(s, m));
      }
    }
    order = term ? rows.filter((r) => r.n).sort((p, q) => q.n - p.n || p.i - q.i) : rows;
    $('output', el).textContent = term ? `${order.length} of ${rows.length}` : '';
    el.classList.toggle('grepped', !!term);
    show(true);
  }
  const load = () =>
    (text ||= fetch(`${root}search.json`)
      .then((r) => r.json())
      .catch(() => {
        text = null;
        return [];
      }));
  const put = (t) => {
    field.value = t;
    grep(t);
  };

  field.addEventListener('focus', load, { once: true });
  field.addEventListener('input', () => {
    clearTimeout(wait);
    wait = setTimeout(() => grep(field.value), 140);
  });
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') field.blur();
    if (e.key === 'Escape') put('');
  });
  clear.addEventListener('click', () => put(''));
  for (const w of words)
    w.addEventListener('click', () => put(w.getAttribute('aria-pressed') === 'true' ? '' : w.textContent.trim()));
  older.addEventListener('click', (e) => {
    e.preventDefault();
    from = from + shown < order.length ? from + shown : 0;
    show(true);
  });
  addEventListener('keydown', (e) => {
    if (e.key !== '/' || screen() !== 'articles' || e.target === field) return;
    e.preventDefault();
    field.focus({ preventScroll: true });
  });

  return {
    articles: {
      sand: () => 'titles',
      enter: () => {
        el.classList.add('sandy');
        for (const q of book.rows) near($('a', q.r.li).href);
      },
      leave: () => el.classList.remove('sandy'),
      draw: (g) => {
        pad = g.PAD;
        big = g.big;
        show();
      },
    },
  };
};
