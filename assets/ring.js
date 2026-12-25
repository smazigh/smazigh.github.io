/* Ring all-reduce, run on letters.

   Every row is one GPU's copy of the word, cut into N chunks.
   have[g][c] is a bitmask: whose shares are already summed into chunk c on GPU g.
   The number of bits set is the font weight you see.

   Lap 1, steps 0..N-2: each GPU sends one chunk on and the receiver adds it.
   Lap 2, steps N-1..2N-3: finished chunks go round again and overwrite.
   All links work at once, and a step ends when the slowest one is done. */
(() => {
  const SLOW = 3;      // a slowed link runs at a third of its speed
  const SEND = 560;    // ms on screen for one healthy transfer
  const REST = 170;    // ms between steps, so the new weight can be seen
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const COUNT = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };

  for (const root of document.querySelectorAll('.ring')) {
    const $ = s => root.querySelector(s) || root.parentElement.querySelector(s);
    const wall = $('.wall'), rail = $('.rail'), say = $('.say'), live = $('.live');
    const run = $('.run'), one = $('.one'), pick = $('.pick'), race = $('.race');
    let wide = root.dataset.wide.split('|'), narrow = root.dataset.narrow.split('|');
    let N, have, hit = [], s, t, clock, slow = new Set(), playing = false, last = 0, frameId = 0, cells, toks, links;

    const laps = () => 2 * (N - 1);
    const mod = x => (x % N + N) % N;
    const sends = (g, k) => k < N - 1 ? mod(g - k) : mod(g + 1 - (k - (N - 1)));
    const weight = m => Math.round(100 + 800 * (bits(m) - 1) / (N - 1));
    const cost = g => slow.has(g) ? SLOW : 1;
    const stepCost = () => slow.size ? SLOW : 1;
    const at = (list, c) => list.slice(0, c).join('').length;
    // Both versions of a chunk are in the page; the stylesheet picks the wide or the narrow one.
    const place = (e, c) => {
      e.append(el('span', 'w', wide[c]), el('span', 'n', narrow[c]));
      for (const [k, v] of [['--sw', at(wide, c)], ['--lw', wide[c].length], ['--sn', at(narrow, c)], ['--ln', narrow[c].length]]) e.style.setProperty(k, v);
      return e;
    };

    function build() {
      N = narrow.length;
      root.style.setProperty('--n', N);
      cells = []; toks = []; links = [];
      wall.replaceChildren(); rail.replaceChildren();
      for (let g = 0; g < N; g++) {
        const row = el('div', 'row');
        cells.push(narrow.map((_, c) => { const b = place(el('b'), c); row.append(b); return b; }));
        wall.append(row);
      }
      // One tile per chunk, plus a twin so the last GPU's tile can re-enter at the top.
      for (let c = 0; c < N; c++) toks.push([0, 1].map(() => {
        const d = place(el('div', 'tok'), c); wall.append(d); return d;
      }));
      for (let g = 0; g < N; g++) {
        const node = el('span', '', 'GPU ' + g), b = el('button', '', 'Slow');
        b.type = 'button';
        b.setAttribute('aria-label', `Slow the link from GPU ${g} to GPU ${mod(g + 1)}`);
        b.onclick = () => { slow.has(g) ? slow.delete(g) : slow.add(g); reset(); play(); };
        node.style.setProperty('--g', g); b.style.setProperty('--g', g);
        rail.append(node, b); links.push(b);
      }
    }
    function reset() {
      have = Array.from({ length: N }, (_, g) => Array(N).fill(1 << g));
      s = 0; t = 0; clock = 0; hit = []; draw();
    }
    function land() {
      const sent = have.map((row, g) => [mod(g + 1), sends(g, s), row[sends(g, s)]]);
      for (const [to, c, m] of sent) have[to][c] = s < N - 1 ? have[to][c] | m : m;
      hit = sent.map(([to, c]) => to * N + c);
      clock += stepCost() / N; s++; t = 0;
    }
    function message() {
      const n = COUNT[N], share = (laps() / N).toFixed(2).replace(/0$/, '');
      if (s >= laps()) return slow.size
        ? `Done, but it took ${SLOW} times as long. ${slow.size === 1 ? 'One slow link' : slow.size + ' slow links'} held up all ${n} GPUs.`
        : `Done. All ${n} copies are complete, and each GPU sent only ${share} times its own data. Now slow a link down.`;
      if (!s && !t) return `Every GPU starts with its own share, so every letter is thin.`;
      return s < N - 1
        ? `First lap, step ${s + 1} of ${N - 1}. Each GPU passes one piece down, and the next one adds it.`
        : `Second lap, step ${s - N + 2} of ${N - 1}. Finished pieces go round again as copies.`;
    }
    function draw() {
      const moving = t > 0 && s < laps();
      cells.forEach((row, g) => row.forEach((b, c) => {
        b.style.setProperty('--w', weight(have[g][c]));
        b.classList.toggle('hit', !moving && hit.includes(g * N + c));
      }));
      for (const pair of toks) for (const d of pair) d.style.visibility = 'hidden';
      if (moving) for (let g = 0; g < N; g++) {
        const c = sends(g, s), p = Math.min(1, t / cost(g)), e = p * p * (3 - 2 * p);
        toks[c].forEach((d, twin) => {
          if (twin && g !== N - 1) return;
          d.style.visibility = 'visible';
          d.style.setProperty('--w', weight(have[g][c]));
          d.classList.toggle('slow', slow.has(g));
          d.style.transform = `translateY(${((twin ? -1 : g) + e) * 100}%)`;
        });
      }
      links.forEach((b, g) => { b.setAttribute('aria-pressed', slow.has(g)); b.textContent = slow.has(g) ? 'Slowed' : 'Slow'; });
      const m = message(); if (say.textContent !== m) say.textContent = m;
      run.textContent = playing ? 'Pause' : s >= laps() ? 'Run again' : 'Run';
      one.disabled = playing;
      if (race) {                       // 1 = one full copy over one healthy link
        const ring = clock + Math.min(t, stepCost()) / N, star = laps();
        race.querySelector('.r').style.width = ring / star * 100 + '%';
        race.querySelector('.rn').textContent = +ring.toFixed(2);
        race.querySelector('.on').textContent = star;
      }
    }
    function frame(now) {
      if (!playing) return;
      t += Math.min(60, now - (last || now)) / SEND; last = now;
      if (t >= stepCost() + REST / SEND) {
        land();
        if (s >= laps()) { playing = false; live.textContent = message(); setTimeout(() => { if (s >= laps()) { hit = []; draw(); } }, 700); }
      }
      draw();
      if (playing) frameId = requestAnimationFrame(frame);
    }
    function play() {
      if (s >= laps()) reset();
      if (still.matches) { while (s < laps()) land(); hit = []; draw(); live.textContent = message(); return; }
      playing = true; last = 0; cancelAnimationFrame(frameId); frameId = requestAnimationFrame(frame); draw();
    }
    run.onclick = () => { if (playing) { playing = false; draw(); } else play(); };
    one.onclick = () => { if (s >= laps()) reset(); else { land(); draw(); } live.textContent = message(); };
    if (pick) pick.onchange = () => { playing = false; wide = narrow = [...pick.value]; slow.clear(); build(); reset(); play(); };

    build(); reset(); wall.classList.remove('wait');
    if (still.matches) { for (let k = 1; k < N; k++) land(); draw(); }
    else new IntersectionObserver((seen, o) => {
      if (!seen[0].isIntersecting) return;
      o.disconnect(); setTimeout(() => { if (!playing && !s) play(); }, 650);
    }, { threshold: .5 }).observe(wall);
  }
})();
