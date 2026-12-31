const { sin, cos, abs, max, floor, sqrt, exp, PI } = Math;

export default ({ N, S, o, a, b, e, put, fr, cl }) => {
  const PIC = {
    greet: {
      get box() {
        return o.v.greet.box;
      },
      live: 1,
      think: [
        [1, 4],
        [1, 7],
      ],
      f: (t) => {
        const v = o.v.greet,
          T1 = v.hop,
          n1 = floor(N * 0.2),
          n2m = floor(N * 0.25),
          pk = v.step > 0 && v.step < 4,
          s = pk ? cl((t - v.t0) / T1) : 0,
          x0 = v.x1 + (v.x2 - v.x1) * (v.step === 2 ? 1 - s : s),
          sg = v.step === 2 ? -1 : 1,
          tight = v.step > 3 ? 1 : max(0, v.step - 1) * 0.06;
        v.open += (tight - v.open) * (v.step > 3 ? 0.24 : 0.1);
        v.hum *= 0.965;
        const op = v.open,
          fl = floor(t * 11);
        for (let j = 0; j < N; j++) {
          if (j < n1) {
            const q = a[j],
              x = v.x1 + (v.x2 - v.x1) * q,
              d = (x - x0) / v.wide,
              g1 = pk ? exp(-d * d) * sg * v.tall : 0,
              h = sin(PI * q * 3) * sin(t * 46) * v.hum * 9 + sin(PI * q) * sin(t * 1.7) * 2.5;
            put(j, x, v.y - g1 + h + (b[j] - 0.5) * 3.2, 1, v.step > 3 || (pk && abs(d) < 1.3) ? 1 : 0);
          } else if (j < n2m) {
            const sd = j & 1,
              w = b[j] * 2 * PI,
              me = sd ? v.step > 1 : 1,
              r = sqrt(a[j]) * (8 + (sd ? 0 : v.step ? 0 : 1.8 * sin(t * 3.4)));
            put(j, (sd ? v.x2 : v.x1) + r * cos(w), v.y + r * sin(w), 1.1, me ? 1 : 0);
          } else {
            const k = v.of[j % v.of.length],
              [nm, X, Y, K1, W2, H2] = v.rows[k],
              q = S[nm],
              i = floor((fr(a[j] * 977.13) * q.length) / 2) * 2,
              tx = X + (q[i] / 10) * K1,
              ty = Y + (q[i + 1] / 10) * K1,
              nx = X + b[j] * W2,
              ny = Y + (0.2 + e[j] * 0.48) * H2,
              live1 = a[(j * 3 + fl * 211) % N];
            put(
              j,
              nx + (tx - nx) * op,
              ny + (ty - ny) * op,
              op > 0.7 ? 1 : 0.25 + live1 * 0.95,
              v.step > 3 && op > 0.7 ? 1 : 0,
            );
          }
        }
      },
    },
  };
  return PIC;
};
