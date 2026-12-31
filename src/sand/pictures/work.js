const { sin, cos, abs, max, hypot, floor, sqrt, exp, pow, PI } = Math;

export default ({ N, S, o, a, b, e, u, put, cloud, fr, cl, sm, now }) => {
  const PIC = {
    hall: {
      live: 1,
      think: [
        [1, 2],
        [3, 5],
      ],
      f: (t) => {
        const q = 0.72,
          n = 7;
        for (let j = 0; j < N; j++) {
          const r = e[j],
            m = (((a[j] * n - t * 0.55) % n) + n) % n,
            k = floor(a[j] * n),
            side = j & 1 ? 1 : -1;
          let w = m,
            X,
            Y,
            z = 1,
            h = 0;
          const rack = floor(m);
          if (r < 0.2) {
            w = rack + (b[j] < 0.5 ? 0.03 : 0.87);
            X = side;
            Y = -0.86 + u[j] * 1.86;
            z = 1.05;
          } else if (r < 0.28) {
            X = side;
            Y = u[j] < 0.5 ? -0.86 : 1;
            w = rack + 0.03 + (m - rack) * 0.84;
          } else if (r < 0.72) {
            const c1 = floor(u[j] * 15) / 15 + 0.035;
            w = rack + 0.1 + (m - rack) * 0.7;
            X = side;
            Y = -0.8 + c1 * 1.76;
            z = 0.8;
            if (b[j] < 0.13) {
              w = rack + 0.15;
              z = 1.7;
              h = sin(t * 7 + floor(u[j] * 15) * 2.4 + side) > 0.2 ? 1 : 0;
            }
          } else if (r < 0.8) {
            w = rack + 0.3 + b[j] * 0.12;
            X = (u[j] - 0.5) * 0.56;
            Y = -0.88;
            z = 1.2;
          } else {
            X = u[j] * 2 - 1;
            Y = b[j] < 0.7 ? 1 : -0.88;
            z = 0.55;
          }
          const d = pow(q, n - 0.6 - w) * 1.12;
          put(j, 500 + X * d * 500, 470 + Y * d * 500, d > 1.05 ? 0 : z * (0.78 + d * 0.75), h);
        }
      },
    },
    net: {
      live: 1,
      think: [
        [2, 3],
        [1, 4],
      ],
      f: (t) => {
        const C = [
            [
              [130, 260],
              [130, 500],
              [130, 740],
            ],
            [
              [500, 140],
              [500, 320],
              [500, 500],
              [500, 680],
              [500, 860],
            ],
            [
              [870, 200],
              [870, 400],
              [870, 600],
              [870, 800],
            ],
          ],
          all = [].concat(...C),
          n = floor(N * 0.6),
          w = t % 2.6;
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const k = j % 12,
              p = all[k],
              l = k < 3 ? 0 : k < 8 ? 1 : 2,
              on = exp(-pow((w - 0.25 - l * 0.8) / 0.22, 2)) * (sin(k * 12.9 + floor(t / 2.6) * 4.1) > -0.45 ? 1 : 0),
              d = b[j] < 0.34 ? 1 : sqrt((b[j] - 0.34) / 0.66),
              v = a[j] * 6.283,
              rr = 50 + on * 16;
            put(
              j,
              p[0] + cos(v) * rr * d,
              p[1] + sin(v) * rr * d,
              0.85 + on * 0.5 + (b[j] < 0.34 ? 0.15 : 0),
              on > 0.35 ? 1 : 0,
            );
          } else {
            const f = j & 1,
              A1 = C[f],
              B1 = C[f + 1],
              p = A1[floor(b[j] * A1.length)],
              q = B1[floor(e[j] * B1.length)],
              v = fr(a[j] + t * 0.12),
              d = hypot(q[0] - p[0], q[1] - p[1]),
              m = 54 / d + v * (1 - 108 / d),
              pu = exp(-pow((w - 0.45 - f * 0.8 - m * 0.5) / 0.07, 2));
            put(j, p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m, 0.72 + pu * 1.1, pu > 0.3 ? 1 : 0);
          }
        }
      },
    },
    cloud: {
      live: 1,
      think: [
        [3, 4],
        [2, 7],
      ],
      f: (t) => {
        const q = S.cloud,
          n1 = floor(N * 0.4),
          n2c = floor(N * 0.82);
        for (let j = 0; j < N; j++) {
          if (j < n1) {
            const i = cloud('cloud', j, n1);
            put(j, q[i] / 40 + sin(t * 0.7) * 14, q[i + 1] / 40 + sin(t * 1.1 + q[i] / 9000) * 7);
          } else {
            const k = floor(a[j] * 72),
              x = 118 + (k % 12) * 64,
              y = 566 + floor(k / 12) * 62,
              hit = fr(t * 0.42 + fr(k * 0.6180339)),
              lit = exp(-hit * 5);
            if (j < n2c) put(j, x + b[j] * 36, y + e[j] * 34, 0.62 + lit * 0.75, lit > 0.4 ? 1 : 0);
            else {
              const v = cl((hit - 0.55) / 0.45);
              put(j, x + 18 + (b[j] - 0.5) * 7, 492 + (y - 492) * v * v - e[j] * 26 * v, v > 0 && v < 1 ? 1 : 0, 0);
            }
          }
        }
      },
    },
    signal: {
      box: [1000, 960],
      live: 1,
      think: [
        [1, 3],
        [1, 7],
      ],
      f: (t) => {
        const X0 = 1130 - ((t * 190 + 1034) % 1260),
          find = exp(-pow((X0 - 520) / 230, 4));
        for (let j = 0; j < N; j++) {
          const l = j % 14 < 11 ? j % 11 : 5,
            x = 40 + a[j] * 920,
            y0 = 190 + l * 58,
            w = x + t * 190;
          let y = y0 + 9 * sin(w / 21 + l * 1.7) + 5 * sin(w / 9 + l),
            z = 0.75,
            h = 0;
          if (l === 5) {
            const d = x - X0;
            y -= 300 * exp(-pow(d / 24, 2)) - 120 * exp(-pow((d - 50) / 21, 2));
            z = 1.15;
            h = abs(d - 14) < 96 ? 1 : 0;
            y += (b[j] - 0.5) * 9;
            if (j % 14 >= 11 && find > 0.02) {
              const v = a[j] * 6.283;
              put(j, X0 + 12 + cos(v) * 150, y0 - 90 + sin(v) * (232 - 26 * find), find * 1.15, 1);
              continue;
            }
          } else y += (b[j] - 0.5) * 4;
          put(j, x, y, z, h);
        }
      },
    },
    scope: {
      live: 1,
      think: [
        [1, 2],
        [2, 6],
      ],
      f: (t) => {
        const q = S.scope,
          n = floor(N * 0.76),
          fq = 2 + 1.1 * sin(t * 0.5),
          am = 95 + 30 * sin(t * 0.8);
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const i = cloud('scope', j, n);
            put(j, q[i] / 40, q[i + 1] / 40);
          } else {
            const v = a[j],
              w = v * 2 * PI * fq - t * 5;
            put(j, 102 + v * 490, 470 + (am * (sin(w) + 0.32 * sin(w * 3 + t))) / 1.15 + (b[j] - 0.5) * 13, 1.25, 1);
          }
        }
      },
    },
    phone: {
      live: 1,
      think: [
        [1, 6],
        [3, 4],
      ],
      f: (t) => {
        const q = S.phone,
          n = floor(N * 0.5),
          ro = (9 * PI) / 180,
          C1 = cos(ro),
          S1 = sin(ro),
          rot = (j, x, y, z, h) =>
            put(j, 500 + (x - 500) * C1 - (y - 500) * S1, 500 + (x - 500) * S1 + (y - 500) * C1, z, h),
          k0 = floor(t / 1.5),
          gl = k0 + sm(((t % 1.5) - 0.75) / 0.75);
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const i = cloud('phone', j, n);
            put(j, q[i] / 40, q[i + 1] / 40);
          } else if (j % 10 === 0) {
            const v = a[j] * 6.283,
              d = sqrt(b[j]) * (46 + 5 * sin(t * 4)),
              x = cos(v) * d,
              y = sin(v) * d;
            rot(j, 636 + x, 830 + y, (abs(x) < 5 && abs(y) < 22) || (abs(y) < 5 && abs(x) < 22) ? 0 : 1.1, 1);
          } else {
            const r = floor(a[j] * 7),
              y0 = 392 + (((((r - gl) * 92) % 644) + 644) % 644) - 60,
              m = b[j];
            let x, y;
            if (m < 0.4) {
              const v = e[j] * 6.283,
                d = sqrt(u[j]) * 30;
              x = 368 + cos(v) * d;
              y = y0 + 30 + sin(v) * d;
            } else if (m < 0.75) {
              x = 420 + e[j] * (230 - (r % 4) * 28);
              y = y0 + 12 + u[j] * 15;
            } else {
              x = 420 + e[j] * (120 + (r % 3) * 34);
              y = y0 + 42 + u[j] * 11;
            }
            rot(j, x, y, y < 380 || y > 888 ? 0 : m > 0.75 ? 0.7 : 1, 0);
          }
        }
      },
    },
    day: {
      box: [1000, 800],
      live: 1,
      think: [
        [1, 2],
        [1, 5],
      ],
      f: (t) => {
        const B = [
            0.12, 0.1, 0.1, 0.34, 0.62, 0.8, 0.95, 1, 0.92, 0.8, 0.74, 0.7, 0.66, 0.58, 0.5, 0.44, 0.4, 0.46, 0.58,
            0.66, 0.6, 0.44, 0.28, 0.16,
          ],
          now = fr(t * 0.09) * 24,
          n = floor(N * 0.84),
          sx1 = 60 + (now / 24) * 880,
          sa = (PI * now) / 24;
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const i = floor(a[j] * 24),
              h = B[i] * 430 * (1 + 0.05 * sin(t * 3 + i)),
              on = floor(now) === i,
              m = e[j];
            let x = 60 + i * 36.7 + b[j] * 28,
              y = 760 - u[j] * h;
            if (m < 0.3) y = 760 - h + (u[j] - 0.5) * 5;
            else if (m < 0.5) x = 60 + i * 36.7 + (b[j] < 0.5 ? 0 : 28);
            put(j, x, y, on ? 1.25 : 0.82, on ? 1 : 0);
          } else {
            const v = a[j] * 6.283,
              d = sqrt(b[j]) * 46;
            put(j, sx1 + cos(v) * d, 300 - sin(sa) * 210 + sin(v) * d, 1, 1);
          }
        }
      },
    },
  };
  return PIC;
};
