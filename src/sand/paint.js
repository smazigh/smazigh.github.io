const pixel = (h) =>
  (255 << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16);

export function painter(c, { W, H, D, N, R, ink, hot }) {
  const g = c.getContext('2d'),
    w = Math.round(W * D),
    h = Math.round(H * D),
    im = g.createImageData(w, h),
    B = new Uint32Array(im.data.buffer),
    INK = pixel(ink),
    HOT = pixel(hot);
  const mix = Float32Array.from({ length: N }, (_, i) => (i * 0.618034) % 1);
  let top = 0,
    end = 0;
  return (P, M, Z, A, thinking) => {
    B.fill(0, top * w, end * w);
    const t0 = top,
      e0 = end;
    top = h;
    end = 0;
    for (const pass of [0, 1])
      for (let i = 0; i < N; i++) {
        const j = M[i],
          z = thinking ? 1 : Z[j];
        if ((thinking ? 0 : A[j]) !== pass || z < 0.05) continue;
        const s = Math.max(1, Math.floor(R * 2 * D * z + mix[i])),
          x = Math.round(P[i * 2] * D - s / 2),
          y = Math.round(P[i * 2 + 1] * D - s / 2);
        if (x < 0 || y < 0 || x + s > w || y + s > h) continue;
        if (y < top) top = y;
        if (y + s > end) end = y + s;
        for (let r = 0, k = y * w + x; r < s; r++, k += w) for (let q = 0; q < s; q++) B[k + q] = pass ? HOT : INK;
      }
    if (end < top) top = end = 0;
    const a = Math.min(t0, top),
      b = Math.max(e0, end);
    if (b > a) g.putImageData(im, 0, 0, 0, a, w, b - a);
  };
}

export function clock(tick) {
  let last = performance.now(),
    touched = last,
    live = true,
    raf = 0,
    timer = 0;
  const touch = () => {
    touched = performance.now();
  };
  const beat = (t) => {
    if (!live) return;
    raf = requestAnimationFrame(beat);
    last = performance.now();
    tick(t);
  };
  const spare = () => {
    if (!live) return;
    const t = performance.now(),
      late = t - last > 120 && !(document.hidden && t - touched > 5000);
    if (late) tick(t);
    timer = setTimeout(spare, late ? 16 : 100);
  };
  addEventListener('pointerdown', touch, { passive: true });
  raf = requestAnimationFrame(beat);
  spare();
  return () => {
    live = false;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    removeEventListener('pointerdown', touch);
  };
}
