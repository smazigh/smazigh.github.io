import { ready, teach } from '../pictures.js';

export default ({ $, $$, v, still, clamp, sand, pour, screen, near }) => {
  const el = $('.projects'),
    names = $$('.rack button', el),
    texts = $$('article', el),
    log = $('.log', el),
    n = names.length,
    drawn = new Set(),
    r = (v.rack = {
      box: [1, 1],
      row: 46,
      open: 180,
      y: names.map(() => 0),
      h: names.map(() => 46),
      status: names.map((b) => b.dataset.status),
      sel: 0,
      pic: '',
    });
  let from = 0,
    last = 0,
    raf = 0;
  const step = (q) => {
    const end = Math.max(0, (n - 1) * r.row + r.open - r.box[1]),
      to = clamp((r.sel - 1) * r.row, 0, end);
    let left = Math.abs(to - from);
    from += (to - from) * q;
    let y = -from;
    for (let k = 0; k < n; k++) {
      const d = (k === r.sel ? r.open : r.row) - r.h[k];
      left += Math.abs(d);
      r.h[k] += d * q;
      r.y[k] = y;
      names[k].style.transform = `translateY(${y.toFixed(1)}px)`;
      names[k].firstElementChild.style.opacity = y > -10 && y + r.row < r.box[1] + 10 ? 1 : 0;
      y += r.h[k];
    }
    return left > 0.4;
  };
  const slide = (t) => {
    const more = step(1 - Math.exp(-Math.min(50, t - (last || t - 16)) / 110));
    last = t;
    if (more) raf = requestAnimationFrame(slide);
    else step(1);
  };
  const pick = async (i) => {
    const k = texts[i].dataset.sand,
      a = $('.go', texts[i]);
    r.sel = i;
    r.pic = drawn.has(k) ? k : '';
    names.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    texts.forEach((b, j) => b.classList.toggle('on', j === i));
    log.href = a.href;
    log.textContent = a.textContent;
    near(a.href);
    cancelAnimationFrame(raf);
    last = 0;
    if (still) step(1);
    else raf = requestAnimationFrame(slide);
    if (r.pic && screen() === 'projects') pour(true, 1);
    if (r.pic) return;
    await ready(k);
    drawn.add(k);
    if (r.sel !== i) return;
    if (sand()) teach(sand());
    r.pic = k;
    if (screen() === 'projects') pour(true, 1);
  };
  names.forEach((b, i) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (i === r.sel) log.click();
      else pick(i);
    });
    b.addEventListener('focus', () => i !== r.sel && b.matches(':focus-visible') && pick(i));
    b.addEventListener('keydown', (e) => {
      const to = names[i + { ArrowDown: 1, ArrowUp: -1 }[e.key]];
      if (!to) return;
      e.preventDefault();
      to.focus();
    });
  });
  $('.rack', el).addEventListener('click', (e) => {
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top - r.y[r.sel];
    if (y > 0 && y < r.h[r.sel]) log.click();
  });
  pick(0);
  return {
    projects: {
      sand: () => 'rack',
      draw: ({ big }) => {
        const { width, height } = $('.rack', el).getBoundingClientRect();
        r.box = [width, height];
        r.row = big ? clamp(height / 12, 46, 64) : 46;
        r.open = clamp(height - (n - 1) * r.row, height * 0.5, height * 0.62);
        el.style.setProperty('--row', r.row + 'px');
        cancelAnimationFrame(raf);
        step(1);
      },
    },
  };
};
