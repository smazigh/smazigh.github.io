const { sin, cos, min, max, hypot, floor, sqrt, pow, PI } = Math;

export default ({ N, o, a, b, e, u, put, inside, fr, sm, rnd }) => {
  const F32 = (n) => new Float32Array(n);
  const PIC = {
    rack: {
      get box() {
        return o.v.rack.box;
      },
      live: 1,
      think: [
        [3, 5],
        [4, 6],
      ],
      f: (t) => {
        const { box, y, h, row, sel, status, pic } = o.v.rack,
          [W, H] = box,
          n = y.length,
          k0 = max(
            0,
            h.findIndex((q, k) => y[k] + q > 0),
          ),
          most = min(n, floor(H / row) + 2),
          big = row / 46,
          vents = W < 330 ? 0 : floor(W / 62),
          tall = h[sel] - row - 14,
          shown = pic && tall > 20 && inside(pic, 16, y[sel] + row, W - 32, tall, min(1, max(0.5, sqrt(tall / 420))));
        for (let j = 0; j < N; j++) {
          if (fr(j * 0.7548777) < 0.52) {
            if (!shown) put(j, W / 2, y[sel] + h[sel] / 2, 0);
            continue;
          }
          const r = e[j];
          let x, z, Y;
          if (r < 0.1) {
            Y = a[j] * H;
            put(j, (j % 2 ? W - 3 : 3) + (b[j] - 0.5) * 2.4, Y, Y > y[sel] - 4 && Y < y[sel] + h[sel] ? 0 : 0.85);
            continue;
          }
          const c = floor(fr(j * 0.618034) * most),
            k = r < 0.27 ? sel : k0 + ((((c - k0) % most) + most) % most),
            open = k === sel,
            side = open ? 1 : 9,
            w = W - side * 2,
            high = h[k] - (open || k === n - 1 ? 6 : 0);
          let lit = open ? 1 : 0;
          if (k >= n) {
            put(j, W / 2, H, 0);
            continue;
          }
          if (r < 0.72) {
            const seam = open || k === n - 1 ? 2 : 1,
              l = a[j] * (seam * w + 2 * high);
            if (l < high) [x, Y] = [0, l];
            else if (l < 2 * high) [x, Y] = [w, l - high];
            else if (l < 2 * high + w) [x, Y] = [l - 2 * high, 0];
            else [x, Y] = [l - 2 * high - w, high];
            x += side + (u[j] - 0.5) * 1.2;
            Y += (b[j] - 0.5) * 1.2;
            z = 0.85;
          } else {
            const mid = (row - 6) / 2;
            if (r < 0.86) {
              const i = j % 5,
                on =
                  status[k] === 'running'
                    ? sin(t * (3 + i * 1.7) + k * 3 + i) > -0.2
                    : status[k] === 'next' && !i && sin(t * 1.6) > 0;
              x = W - (28 + i * 13 * big) + (b[j] - 0.5) * 5 * big;
              Y = mid + (u[j] - 0.5) * 5 * big;
              z = on ? 1.05 : 0.45;
              lit = on ? 1 : 0;
            } else {
              x = W - (104 + (j % (vents || 1)) * 7) * big;
              Y = mid + (b[j] - 0.5) * 17 * big;
              z = vents ? 0.5 : 0;
              lit = 0;
            }
          }
          Y += y[k];
          put(j, x, Y, Y < 0 || Y > H ? 0 : z, lit);
        }
      },
    },
    ring: {
      live: 1,
      think: [
        [2, 3],
        [3, 4],
      ],
      f: (t) => {
        const K1 = 8,
          st = 0.75,
          n = floor(t / st) % 17,
          v = sm(fr(t / st) / 0.75),
          lv1 = min(1, (n + v) / 14);
        for (let j = 0; j < N; j++) {
          const k = j % K1,
            w0 = -PI / 2 + (k / K1) * 2 * PI,
            cx = 500 + 385 * cos(w0),
            cy = 500 + 385 * sin(w0),
            m = e[j];
          if (m < 0.33) {
            const p = a[j] * 4,
              s = floor(p),
              q = (p - s) * 2 - 1,
              r = 66 + (b[j] - 0.5) * 5;
            put(
              j,
              cx + (s === 0 ? q : s === 1 ? 1 : s === 2 ? -q : -1) * r,
              cy + (s === 0 ? -1 : s === 1 ? q : s === 2 ? 1 : -q) * r,
              1.05,
            );
          } else if (m < 0.62) put(j, cx + (a[j] * 2 - 1) * 50, cy + 50 - b[j] * 100 * max(0.06, lv1), 0.85);
          else if (m < 0.77) {
            const w = w0 + ((0.5 + (a[j] - 0.5) * 0.46) * 2 * PI) / K1,
              r = 385 + (b[j] - 0.5) * 5;
            put(j, 500 + r * cos(w), 500 + r * sin(w), 0.7);
          } else {
            const go1 = n < 14,
              w = w0 + ((go1 ? v : 0) * 2 * PI) / K1,
              q = 24;
            put(j, 500 + 385 * cos(w) + (a[j] * 2 - 1) * q, 500 + 385 * sin(w) + (b[j] * 2 - 1) * q, go1 ? 1.1 : 0, 1);
          }
        }
      },
    },
    suite: {
      live: 1,
      think: [
        [1, 4],
        [2, 5],
      ],
      f: (t) => {
        const C = [
            [340, 225],
            [660, 225],
            [180, 500],
            [500, 500],
            [820, 500],
            [340, 775],
            [660, 775],
          ],
          s = t % 11;
        for (let j = 0; j < N; j++) {
          const k = j % 7,
            [cx, cy] = C[k],
            m = e[j],
            q = sm((s - 0.3 - k * 0.45) / 1.1) * (1 - sm((s - 8.6 - k * 0.12) / 0.8)),
            load = q * (0.8 + 0.07 * sin(t * 8 + k * 2.1) + 0.05 * sin(t * 23 + k)),
            A0 = (v) => ((145 + 250 * v) * PI) / 180;
          if (m < 0.3) {
            const w = a[j] * 2 * PI,
              r = 134 + (b[j] - 0.5) * 7;
            put(j, cx + r * cos(w), cy + r * sin(w), 1);
          } else if (m < 0.5) {
            const w = A0(floor(a[j] * 11) / 10),
              r = 100 + b[j] * 20;
            put(j, cx + r * cos(w), cy + r * sin(w), 0.9);
          } else if (m < 0.56) {
            const w = a[j] * 2 * PI,
              r = sqrt(b[j]) * 13;
            put(j, cx + r * cos(w), cy + r * sin(w), 1.1, 1);
          } else if (m < 0.8) {
            const w = A0(load),
              r = b[j] * 92,
              th = (a[j] - 0.5) * (9 - b[j] * 7);
            put(j, cx + r * cos(w) - th * sin(w), cy + r * sin(w) + th * cos(w), 1.15, 1);
          } else {
            const w = A0(a[j] * load),
              r = 113 + (b[j] - 0.5) * 9;
            put(j, cx + r * cos(w), cy + r * sin(w), load > 0.03 ? 0.95 : 0, 1);
          }
        }
      },
    },
    kernel: {
      live: 1,
      think: [
        [2, 6],
        [3, 3],
      ],
      f: (t) => {
        const G6 = 6,
          cs = 152,
          x0 = 500 - cs * 3,
          way = [
            [0, 0],
            [2, 1],
            [3, 3],
            [1, 2],
            [0, 3],
            [3, 0],
          ],
          s = t / 2.1,
          k0 = floor(s),
          v = sm((fr(s) - 0.45) / 0.5),
          A1 = way[k0 % 6],
          B1 = way[(k0 + 1) % 6],
          fx1 = A1[0] + (B1[0] - A1[0]) * v,
          fy1 = A1[1] + (B1[1] - A1[1]) * v;
        for (let j = 0; j < N; j++) {
          if (e[j] < 0.13) {
            const p = a[j] * 4,
              q = floor(p),
              z = (p - q) * 3,
              th = (b[j] - 0.5) * 9;
            const X = q === 0 ? z : q === 1 ? 3 : q === 2 ? 3 - z : 0,
              Y = q === 0 ? 0 : q === 1 ? z : q === 2 ? 3 : 3 - z;
            put(j, x0 + (fx1 + X) * cs + (q % 2 ? th : 0), x0 + (fy1 + Y) * cs + (q % 2 ? 0 : th), 1.3, 1);
          } else {
            const k = j % 36,
              cx = k % 6,
              cy = floor(k / 6),
              inn = min(
                sm((cx + 0.5 - fx1) * 2.2 + 0.5),
                sm((fx1 + 3 - cx - 0.5) * 2.2 + 0.5),
                sm((cy + 0.5 - fy1) * 2.2 + 0.5),
                sm((fy1 + 3 - cy - 0.5) * 2.2 + 0.5),
              ),
              l = floor(u[j] * 4),
              len = [96, 84, 92, 52][(l + k) % 4];
            put(j, x0 + cx * cs + 28 + a[j] * len, x0 + cy * cs + 30 + l * 26 + b[j] * 11, 0.42 + inn * 0.85);
          }
        }
      },
    },
    moon: {
      live: 1,
      think: [
        [1, 3],
        [4, 4],
      ],
      f: (t) => {
        const q =
            PIC.moon.pts ||
            (PIC.moon.pts = (() => {
              const cr = Array.from({ length: 22 }, () => {
                  const r = sqrt(rnd()) * 0.86,
                    w = rnd() * 6.283;
                  return [r * cos(w), r * sin(w), 0.05 + pow(rnd(), 2.4) * 0.21];
                }),
                F1 = F32(N * 4);
              for (let j = 0; j < N; j++) {
                const r = sqrt(a[j]),
                  w = b[j] * 6.283,
                  x = r * cos(w),
                  y = r * sin(w);
                let k = 1;
                for (const [X, Y, R1] of cr) {
                  const d = hypot(x - X, y - Y) / R1;
                  if (d < 0.86) k *= 0.52;
                  else if (d < 1.12) k *= 1.6;
                }
                F1.set([x, y, sqrt(max(0, 1 - r * r)), k], j * 4);
              }
              return F1;
            })()),
          w = t * 0.5 + 0.5,
          lx = sin(w),
          lz = cos(w);
        for (let j = 0; j < N; j++) {
          const x = q[j * 4],
            y = q[j * 4 + 1],
            l = x * lx + q[j * 4 + 2] * lz;
          put(
            j,
            500 + x * 400,
            500 + y * 400,
            (l > 0 ? 0.5 + l * 0.85 : 0.3) * (l > 0 ? min(1.35, q[j * 4 + 3]) : 1),
            0,
          );
        }
      },
    },
  };
  return PIC;
};
