const { sin, cos, min, max, sqrt, pow, PI, hypot, abs, exp } = Math;

export default ({ N, o, a, b, e, u, put, fr, rnd }) => {
  const F32 = (n) => new Float32Array(n),
    HOME = F32(N * 2),
    HEAP = F32(N * 2),
    WAIT = F32(N),
    BRICK = new Uint8Array(N),
    CUT = 262,
    HOLD = 2,
    G = 1500;
  const bez = (p, t) => {
    const s = 1 - t,
      w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    return [0, 1].map((k) => p.reduce((v, q, i) => v + q[k] * w[i], 0));
  };
  const line = [];
  for (const p of [
    [
      [330, 40],
      [455, 40],
      [505, 95],
      [505, 200],
    ],
    [
      [505, 200],
      [505, 250],
      [505, 300],
      [505, 340],
    ],
    [
      [505, 340],
      [505, 440],
      [560, 500],
      [672, 500],
    ],
  ])
    for (let i = line.length ? 1 : 0; i <= 60; i++) line.push(bez(p, i / 60));
  const M = line.length - 1,
    wide = line.map((_, i) => 15 + 62 * pow(sin(PI * min(1, (i / M) * 1.02)), 1.5)),
    sum = [0];
  for (let i = 1; i <= M; i++)
    sum.push(
      sum[i - 1] + (hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) * (wide[i] + wide[i - 1])) / 2,
    );
  const loose = [],
    block = [];
  for (let j = 0; j < N; j++) {
    const v = a[j] * sum[M];
    let lo = 0,
      hi = M;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (sum[m] > v) hi = m;
      else lo = m;
    }
    const k = (v - sum[lo]) / (sum[hi] - sum[lo]),
      [x0, y0] = line[lo],
      [x1, y1] = line[hi],
      d = hypot(x1 - x0, y1 - y0) || 1,
      w = (wide[lo] + (wide[hi] - wide[lo]) * k) * (b[j] - 0.5),
      y = y0 + (y1 - y0) * k + ((x1 - x0) / d) * w;
    HOME[j * 2] = x0 + (x1 - x0) * k - ((y1 - y0) / d) * w;
    HOME[j * 2 + 1] = j % 2 ? 1000 - y : y;
    if (HOME[j * 2 + 1] < CUT) {
      BRICK[j] = 1;
      block.push(j);
    } else loose.push(j);
  }
  // The heap before the block lands on it, and after. Sand settles at an angle, so both are cones with a soft tip.
  const cone = (high, wide) => (x) => 975 - high * max(0, 1.05 - sqrt(((x - 500) / wide) ** 2 + 0.0025)),
    low = cone(178, 400),
    full = cone(232, 452),
    pile = (n, over, under) => {
      const q = [];
      while (q.length < n) {
        const x = 500 + 490 * (rnd() + rnd() - 1),
          a1 = over(x),
          b1 = under(x);
        if (b1 - a1 > 1 && rnd() * 190 < b1 - a1) q.push([x, a1 + (b1 - a1) * rnd()]);
      }
      return q;
    };
  const spots = pile(loose.length, low, () => 975).sort((p, q) => q[1] - p[1]);
  loose
    .sort((p, q) => HOME[q * 2 + 1] + u[q] * 90 - HOME[p * 2 + 1] - u[p] * 90)
    .forEach((j, i) => {
      HEAP[j * 2] = spots[i][0];
      HEAP[j * 2 + 1] = spots[i][1];
      WAIT[j] = (i / loose.length) * 0.95 + u[j] * 0.12;
    });
  // The block's own grains become the new skin of the heap: left ones roll left, right ones right, low ones first.
  const skin = pile(block.length, full, low).sort((p, q) => p[0] - q[0]);
  block
    .sort((p, q) => HOME[p * 2] + (a[p] - 0.5) * 60 - HOME[q * 2] - (a[q] - 0.5) * 60)
    .forEach((j, i) => {
      HEAP[j * 2] = skin[i][0];
      HEAP[j * 2 + 1] = skin[i][1];
    });
  const FOOT = block.reduce((m, j) => max(m, HOME[j * 2 + 1]), 0),
    DROP = low(500) + 12 - FOOT,
    HIT = HOLD + sqrt(DROP / G);
  return {
    brace: {
      live: (t) => !o.v.end.free || t - o.v.end.t0 < 6,
      think: [
        [1, 3],
        [3, 5],
      ],
      f: (t) => {
        const v = o.v.end,
          T = v.free ? t - v.t0 : -1,
          fell = T > HOLD ? min(DROP, G * (T - HOLD) ** 2) : 0,
          shake = T > 0.9 && T < HOLD ? sin(T * 70) * 1.5 * (T - 0.9) : 0,
          hit = T - HIT;
        for (let j = 0; j < N; j++) {
          const x0 = HOME[j * 2],
            y0 = HOME[j * 2 + 1],
            size = 0.8 + 0.3 * b[j];
          if (BRICK[j] && T >= 0) {
            const depth = (FOOT - y0) / FOOT,
              r = hit - depth * 0.34 - u[j] * 0.05;
            if (r <= 0) {
              const sunk = hit > 0 ? min(hit / 0.34, 1) * depth * FOOT * 0.55 : 0;
              put(j, x0 + shake, y0 + fell + sunk, size, 0);
              continue;
            }
            const x1 = HEAP[j * 2],
              y1 = HEAP[j * 2 + 1],
              sx = x0,
              sy = min(y0 + DROP + depth * FOOT * 0.55, low(500) + 20),
              long = 0.55 + 0.9 * e[j],
              k = min(1, r / long),
              x = sx + (x1 - sx) * k * (1.35 - 0.35 * k),
              hop = 4 * k * (1 - k) * (14 + 130 * b[j] ** 3 * (0.4 + abs(x1 - 500) / 420));
            put(j, x, min(sy + (y1 - sy) * k * k, full(x) + 40 * (1 - k) + (y1 - full(x1))) - hop, size, 0);
            continue;
          }
          const x1 = HEAP[j * 2],
            y1 = HEAP[j * 2 + 1],
            q = T - WAIT[j];
          if (q > 0) {
            const y = y0 + G * q * q,
              k = min(1, max(0, (y - y0) / max(1, y1 - y0))),
              jolt =
                hit > 0 && hit < 0.5
                  ? max(0, 1 - abs(x1 - 500) / 240) * sin(hit * 34 + u[j] * 3) * 5 * exp(-hit * 9)
                  : 0;
            put(j, x0 + (x1 - x0) * k * k, min(y, y1) + jolt, size, 0);
          } else if (T < 0 && j % 97 === 0) {
            const s = fr(t * 0.42 + u[j] * 3.3);
            put(j, 330 + (a[j] - 0.5) * 16, 960 + s * s * 210, size * (1 - s), 1);
          } else put(j, x0 + sin(t * 1.3 + y0 * 0.012) * 1.6, y0 + cos(t * 1.1 + x0 * 0.02) * 1.2, size, 0);
        }
      },
    },
  };
};
