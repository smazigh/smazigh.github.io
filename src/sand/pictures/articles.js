const { floor, sin, ceil, max } = Math;

export default ({ N, W, o, a, b, e, u, put, fr }) => ({
  titles: {
    abs: 1,
    live: 1,
    think: [
      [1, 6],
      [2, 6],
    ],
    f: (t) => {
      const R = o.v.titles.rows,
        n = max(1, R.length),
        each = ceil(N / n);
      for (const r of R) r.worn += (r.to - r.worn) * 0.05;
      for (let j = 0; j < N; j++) {
        const r = R[j % n];
        if (!r) {
          put(j, W / 2, -50, 0);
          continue;
        }
        const i = floor((floor(j / n) / each) * (r.ink.length / 2)) * 2;
        let x = r.x + r.ink[i] * r.k,
          y = r.y + r.ink[i + 1] * r.k,
          z = r.size;
        if (b[j] < r.worn * (1 + 0.8 * sin(x * 0.045 + r.seed) * sin(y * 0.13 + x * 0.02))) {
          const w = fr(t * 0.09 * (0.6 + u[j]) + e[j]);
          x += w * (75 + 200 * u[j]) * r.far;
          y += (w * w * 26 * (u[j] - 0.3) + sin(w * 9 + j) * 3) * r.far;
          z *= 1 - w;
        }
        put(j, x + (a[j] - 0.5) * 0.7, y + (b[j] - 0.5) * 0.7, x > W ? 0 : z);
      }
    },
  },
});
