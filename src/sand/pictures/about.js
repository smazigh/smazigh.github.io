const { sin, cos, abs, min, max, floor, sqrt, exp, pow, PI } = Math;

export default ({ N, S, o, a, b, e, u, put, cloud, fr, cl, sm }) => {
  const PIC = {
    name: {
      box: [1000, 960],
      live: 1,
      think: [
        [1, 2],
        [3, 5],
      ],
      f: (t) => {
        const v = o.v.name,
          Y = 780;
        if (v.say) {
          v.t0 = t;
          v.say = 0;
        }
        const s = t - v.t0,
          p = s / 1.25,
          op = sm(s / 0.16) * (1 - sm((s - 3.9) / 0.7)),
          on = p < 0 || p > 1.05 ? -1 : p < 0.27 ? 0 : p < 0.82 ? 1 : 2,
          q = S.ar,
          W1 = S.sword,
          n1 = floor(N * 0.5),
          fl = floor(t * 14);
        for (let j = 0; j < N; j++) {
          if (j < n1) {
            const i = cloud('ar', j, n1),
              x = q[i] / 10,
              y = q[i + 1] / 10,
              l = x > v.cut[1] ? 0 : x > v.cut[0] ? 1 : 2,
              h = l === on ? 1 : 0,
              w = pow(max(0, sin(x / 210 - t * 1.5)), 14);
            put(
              j,
              50 + x * 0.9 + (b[j] - 0.5) * (2 + h * 9),
              4 + y * 0.9 + (e[j] - 0.5) * (2 + h * 9) - w * 6,
              0.95 + w * 0.3 + h * 0.25,
              h,
            );
          } else {
            const i = floor(((j - n1) * (W1.length / 2)) / (N - n1)) * 2,
              x = 1000 - W1[i] / 10,
              y0 = W1[i + 1] / 10 - 500,
              k = (x - 312) / 648;
            let y = y0,
              h = 0,
              z = 0.92 + pow(max(0, sin((x + y0 * 0.4) / 300 - t * 1.4)), 30) * 0.7;
            if (op > 0 && k > 0) {
              const r = sm((p - k) * 16 + 0.5) * op,
                f1 = (a[(j + fl * 131) % N] * 0.5 + e[j] * 0.5) * 2 - 1;
              let g1;
              if (k < 0.27) g1 = f1 * 86 * pow(sin(PI * cl(k / 0.27)), 0.6);
              else if (k < 0.82) {
                const c = (k - 0.27) / 0.55,
                  m = fr(c * 15),
                  E1 = pow(sin(PI * cl(c)), 0.4);
                g1 =
                  -E1 *
                    118 *
                    (exp(-2.5 * m) * sin(2 * PI * m * (3.3 - 1.1 * c)) +
                      0.45 * exp(-3.4 * m) * sin(2 * PI * m * (8 + 4 * c))) +
                  (e[j] - 0.5) * 9;
              } else g1 = f1 * 40 * pow(sin(PI * cl((k - 0.82) / 0.18)), 0.6);
              y = y0 + (g1 - y0) * r;
              h = r > 0.3 && abs(k - p) < 0.07 ? 1 : 0;
              z = 1;
            }
            put(j, x + (b[j] - 0.5) * 2, Y + y + (e[j] - 0.5) * 2, z, h);
          }
        }
      },
    },
    road: {
      box: [880, 1000],
      live: 1,
      think: [
        [2, 3],
        [4, 5],
      ],
      f: (t) => {
        const v = o.v.road,
          P1 = v.path,
          m1 = P1.length / 2 - 1,
          X = -95,
          Y = -62,
          n1 = floor(N * 0.44),
          n2m = floor(N * 0.54),
          n3 = floor(N * 0.64),
          n4 = floor(N * 0.84),
          at1 = (u1) => {
            const g = cl(u1) * m1,
              i = min(m1 - 1, floor(g)),
              f1 = g - i;
            return [P1[i * 2] + (P1[i * 2 + 2] - P1[i * 2]) * f1, P1[i * 2 + 1] + (P1[i * 2 + 3] - P1[i * 2 + 1]) * f1];
          };
        if (v.fly) {
          v.t0 = t;
          v.fly = 0;
        }
        v.head = (t - v.t0) / v.secs;
        if (!v.own && v.head > 1) {
          v.t0 = t;
          v.head = 0;
        }
        const hd = v.own ? min(v.head, 1) : v.head,
          spin = v.own && v.head > 1 ? t * 3.4 * v.dir : 0;
        for (let j = 0; j < N; j++) {
          if (j < n1) {
            const q = S.coast,
              i = cloud('coast', j, n1),
              y = q[i + 1] / 10 + Y;
            put(j, q[i] / 10 + X, y, y > 992 ? 0 : 0.85);
          } else if (j < n2m) {
            const q = S.land,
              i = floor(((j - n1) * (q.length / 2)) / (n2m - n1)) * 2,
              y = q[i + 1] / 10 + Y;
            put(j, q[i] / 10 + X, y, y > 992 ? 0 : 0.45);
          } else if (j < n3) {
            const k = j % 4,
              [cx, cy] = v.wells[k],
              on = v.sel === k,
              g1 = floor(u[j] * 3),
              r = (k ? [9, 47, 66] : [9, 26, 26])[g1] * (on ? 1 + 0.05 * sin(t * 4 - g1) : 1),
              w = b[j] * 2 * PI,
              s = g1 ? r + (e[j] - 0.5) * 2.4 : r * sqrt(e[j]);
            put(j, cx + X + s * cos(w), cy + Y + s * sin(w), g1 ? (on ? 0.75 : 0.42) : 1.05, on ? 1 : 0);
          } else if (j < n4) {
            const u1 = a[j],
              q = at1(u1),
              sh = !v.own || u1 < hd;
            put(j, q[0] + X + (b[j] - 0.5) * 2.4, q[1] + Y + (e[j] - 0.5) * 2.4, sh ? 0.62 : 0);
          } else {
            const l = b[j] * b[j];
            if (v.pull) {
              const [dx, dy] = v.pull;
              put(
                j,
                v.wells[0][0] + dx * a[j] + X + (e[j] - 0.5) * 7 * a[j],
                v.wells[0][1] + dy * a[j] + Y + (u[j] - 0.5) * 7 * a[j],
                1,
                1,
              );
            } else if (spin && v.hit > 0) {
              const [cx, cy] = v.wells[v.hit],
                w = v.w0 + spin - l * 2.2 * v.dir,
                r = v.r0 + (e[j] - 0.5) * 8 * (1 - l);
              put(j, cx + X + r * cos(w), cy + Y + r * sin(w), 1.15 - l * 0.6, 1);
            } else {
              const q = at1(hd - l * 0.085),
                th = (1 - l) * 11;
              put(
                j,
                q[0] + X + (e[j] + a[j] - 1) * th,
                q[1] + Y + (u[j] - 0.5) * th * 1.4,
                hd >= 1 && v.own ? 0 : 1.2 - l * 0.7,
                1,
              );
            }
          }
        }
      },
    },
    bench: {
      box: [1000, 1080],
      acts: {
        // Two streams fill the cup, somebody drinks it, and it starts again.
        'part-coffee': (t) => {
          const s = t % 15.5,
            from = 1,
            to = 10.5,
            full = sm((s - from - 0.4) / 9.2) * (1 - sm((s - 13) / 1.4)),
            top = 878 - 150 * full,
            half = (y) => 148 * pow(max(0, 1 - pow(max(0, (y - 690) / 196), 2.6)), 0.46);
          return (j) => {
            if (fr(j * 0.7548777) > 0.3) return;
            if (j % 6 === 0) {
              const p = fr(t * 1.6 + e[j]),
                born = s - p / 1.6,
                side = j % 12 ? 80 : -80;
              return [
                380 + side * (1 - 0.12 * p) + (a[j] - 0.5) * 13 * (1 - 0.5 * p),
                562 + (top - 562) * p * p,
                born > from && born < to ? 1 : 0,
                1,
              ];
            }
            const y = 880 - (880 - top) * b[j];
            return [
              380 + (a[j] * 2 - 1) * half(y),
              y + (b[j] > 0.93 ? sin(t * 9 + a[j] * 14) * 2.5 : 0),
              full > 0.01 ? 0.95 : 0,
              1,
            ];
          };
        },
        // The cutter closes, the part drops on the bench and rolls away, and the next one is waiting.
        'part-shop': (t, names) => {
          const s = max(0, t - 1.4) % 4.6,
            wide = 0.2 * (1 - sm((s - 0.5) / 0.22) + sm((s - 1.1) / 0.6)),
            cut = max(0, s - 0.72),
            down = min(86, 1100 * cut * cut),
            hop = cut > 0.28 ? abs(sin((cut - 0.28) * 11)) * 16 * exp(-(cut - 0.28) * 6) : 0,
            roll = 350 * sm((cut - 0.35) / 2.3),
            size = s > 4 ? sm((s - 4) / 0.5) : 1 - sm((s - 3.2) / 0.4),
            away = s < 4 ? 1 : 0,
            piece = names.indexOf('piece'),
            jaws = [names.indexOf('cutter'), names.indexOf('cutter2')];
          const turn = (x, y, X, Y, w) => [
            X + (x - X) * cos(w) - (y - Y) * sin(w),
            Y + (x - X) * sin(w) + (y - Y) * cos(w),
          ];
          return (j, p, x, y) => {
            if (p === piece) {
              const [u1, v1] = turn(x, y, 488, 640, (roll * away) / 74);
              return [u1 + roll * away, v1 + (down - hop) * away, size];
            }
            const k = jaws.indexOf(p);
            return k < 0 ? null : turn(x, y, 702, 640, k ? wide : -wide);
          };
        },
      },
      live: 1,
      think: [
        [3, 5],
        [2, 4],
      ],
      f: (t) => {
        const v = o.v.bench,
          sel = v.sel,
          go1 = sel >= 0 ? sm((t - 0.55) / 0.9) * v.apart : 0,
          c = floor(t / 1.7) % 9,
          tz = pow(sin(PI * fr(t / 1.7)), 2) * 0.16,
          act = sel >= 0 && PIC.bench.acts[v.names[sel]]?.(t, S[v.names[sel]].names);
        for (let j = 0; j < N; j++) {
          const k = sel >= 0 ? sel : j % 9,
            q = S[v.names[k]],
            m = q.length / 2,
            i = floor((sel >= 0 ? j / N : floor(j / 9) / (N / 9)) * m) % m,
            p = q.part[i],
            d = q.d[p],
            g1 = sel >= 0 ? go1 : k === c ? tz : 0,
            x = q[i * 2] / 10 - 500 + d[0] * g1,
            y = q[i * 2 + 1] / 10 - 500 + d[1] * g1;
          if (sel >= 0) {
            const on = v.part.includes(p) && go1 > 0.5,
              bob = on && !act ? sin(t * 3.2) * 5 : 0,
              [mx = x + 500, my = y + 500, size = 1, hot = on] = act?.(j, p, x + 500, y + 500) || [];
            put(
              j,
              500 + (mx - 500) * 0.88 * v.fit + (b[j] - 0.5) * 3.4,
              (520 + (my - 500) * 0.88) * v.fit + (e[j] - 0.5) * 3.4 + bob,
              size * (hot ? 1.1 : 0.92),
              hot ? 1 : 0,
            );
          } else
            put(
              j,
              167 + 333 * (k % 3) + x * 0.3 + (b[j] - 0.5) * 2,
              180 + 355 * floor(k / 3) + y * 0.3 + (e[j] - 0.5) * 2,
              0.86,
            );
        }
      },
    },
  };
  return PIC;
};
