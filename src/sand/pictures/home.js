const { sin, cos, abs, hypot, floor, sqrt, exp, PI } = Math;

export default ({ N, T, S, F, o, a, b, e, put, cloud, fr }) => {
  const n2 = N * 2;
  const PIC = {
    face: {
      f: (t) => {
        const q = S.face,
          w = ((t + 1) % 7) * 700,
          fade = F[3];
        for (let j = 0; j < N; j++) {
          const i = cloud('face', j, N),
            x = q[i],
            y = q[i + 1],
            d = w < 3600 ? hypot(x - 1270, y - 900) - w : 999,
            k = d > -260 && d < 260 ? cos((d / 260) * PI) + 1 : 0;
          put(j, x, y - k * 9, 1 + k * 0.28);
        }
        if (fade)
          for (let j = 0, i = 0; j < N; j++, i += 2) {
            if (T[i + 1] < F[3] - a[j] * F[5] && T[i] > F[4] + a[j] * F[5]) continue;
            let k = i;
            do k = (k + 7302) % n2;
            while (T[k + 1] > F[3] - F[5] || T[k] < F[4] + F[5]);
            T[i] = T[k] + (b[j] - 0.5) * 3;
            T[i + 1] = T[k + 1] + (e[j] - 0.5) * 3;
          }
      },
      live: (t) => (t + 1) % 7 < 5.4,
    },
    chart: {
      abs: 1,
      live: 0,
      f: () => {
        const q = o.chart;
        if (!q) return;
        for (let j = 0; j < N; j++) {
          if (j % 10 < 6) {
            const f = j % 6;
            put(j, q.X0 + f * q.DX + (b[j] - 0.5) * 2.4, q.T + a[j] * q.RH * 7, 1);
          } else {
            const d = q.dots[floor(e[j] * q.dots.length)],
              v = a[j] * 6.283,
              m = sqrt(b[j]) * d[2];
            put(j, d[0] + cos(v) * m, d[1] + sin(v) * m, 1);
          }
        }
      },
    },
    scroll: {
      live: 1,
      think: [
        [1, 3],
        [3, 5],
      ],
      f: (t) => {
        for (let j = 0; j < N; j++) {
          const turn = 4.6 * 2 * PI,
            v = fr(a[j] + t * 0.012),
            w = v * turn,
            r = 520 * exp(-0.115 * w),
            edge = b[j],
            th = r * 0.2,
            y = edge < 0.3 ? -1 : edge < 0.6 ? 1 : e[j] * 2 - 1,
            R1 = r + y * th * 0.5,
            an = w * 1 + 1 - t * 0.22;
          put(j, 500 + R1 * cos(an), 500 + R1 * sin(an), 0.5 + r / 620);
        }
      },
    },
  };
  return PIC;
};
