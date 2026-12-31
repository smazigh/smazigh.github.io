const { sin, cos, abs, min, max, hypot, floor, sqrt, exp, atan2, acos, pow, PI } = Math;

export default ({ N, W, S, o, a, b, e, u, put, cloud, solid, fr, cl, sm, rnd, now }) => {
  const F32 = (n) => new Float32Array(n);
  const PIC = {
    gpu: {
      film: 12.5, // where it ends, in seconds; after that it folds back into its first frame
      box: [1000, 830],
      live: 1,
      think: [
        [2, 3],
        [4, 5],
      ],
      f: (t0) => {
        const LOOP = 13.6,
          t = t0 % LOOP,
          LAY = [
            [5.5, 3.8, 0, 0.2],
            [2.6, 2.5, 0.3, 0.5],
            [4.4, 3, 0.7, 1.35],
            [4.75, 3.25, 1.45, 3.9],
          ];
        const G1 =
          PIC.gpu.g ||
          (PIC.gpu.g = (() => {
            const F1 = F32(N * 5),
              pk = (q) => q[floor(rnd() * q.length)],
              rim = (hx, hz) => {
                const p = rnd() * (hx + hz) * 4;
                return p < hx * 2
                  ? [p - hx, hz]
                  : p < hx * 4
                    ? [p - hx * 3, -hz]
                    : p < hx * 4 + hz * 2
                      ? [hx, p - hx * 4 - hz]
                      : [-hx, p - hx * 4 - hz * 3];
              };
            for (let j = 0; j < N; j++) {
              const m = rnd(),
                r = rnd(),
                q = rnd(),
                s = rnd();
              let k,
                x,
                y,
                z,
                w = 1;
              const R = (v) => (rnd() * 2 - 1) * v;
              if (m < 0.27) {
                k = 0;
                y = 0.2;
                if (r < 0.26) {
                  [x, z] = rim(5.5, 3.8);
                  if (q < 0.4) y = rnd() * 0.2;
                } else if (r < 0.46) {
                  x = R(5.5);
                  z = R(3.8);
                  w = 0.6;
                } else if (r < 0.82) {
                  const i = floor(q * 12),
                    c = -4.6 + i * 0.836,
                    sd = s < 0.5 ? 1 : -1;
                  const [a1, b1] = rnd() < 0.62 ? rim(0.32, 0.24) : [R(0.32), R(0.24)];
                  x = c + a1;
                  z = sd * 3.32 + b1;
                  y = 0.62;
                  if (rnd() < 0.3) {
                    y = 0.2 + rnd() * 0.42;
                    z = sd * 3.32 + 0.24;
                  }
                } else if (r < 0.9) {
                  const v = q * 6.283;
                  x = pk([-5.1, 5.1]) + cos(v) * 0.22;
                  z = pk([-3.45, 3.45]) + sin(v) * 0.22;
                } else {
                  const i = floor(q * 14);
                  x = -4.4 + i * 0.68;
                  z = (s < 0.5 ? 1 : -1) * (2.55 + rnd() * 0.5);
                  w = 0.7;
                }
              } else if (m < 0.47) {
                k = 1;
                y = 0.5;
                if (r < 0.2) {
                  [x, z] = rim(2.6, 2.5);
                } else if (r < 0.28) {
                  x = R(2.6);
                  z = R(2.5);
                  w = 0.5;
                } else if (r < 0.66) {
                  const d = q < 0.5 ? -0.62 : 0.62;
                  if (s < 0.3) {
                    const e1 = rim(0.56, 1.45);
                    x = d + e1[0];
                    z = e1[1];
                  } else {
                    x = d + (floor(rnd() * 6) + 0.15 + rnd() * 0.7) * 0.187 - 0.56;
                    z = (floor(rnd() * 15) + 0.15 + rnd() * 0.7) * 0.193 - 1.45;
                  }
                  y = 0.62;
                  w = 1.15;
                } else {
                  const i = floor(q * 4),
                    sd = s < 0.5 ? -1 : 1,
                    e1 = rnd() < 0.6 ? rim(0.44, 0.5) : [R(0.44), R(0.5)];
                  x = sd * 1.88 + e1[0];
                  z = -1.78 + i * 1.19 + e1[1];
                  y = 0.66;
                  w = 0.9;
                }
              } else if (m < 0.64) {
                k = 2;
                if (r < 0.3) {
                  [x, z] = rim(4.4, 3);
                  y = q < 0.5 ? 0.7 : 1;
                } else if (r < 0.4) {
                  x = R(4.4);
                  z = R(3);
                  y = 1;
                  w = 0.55;
                } else {
                  const i = floor(q * 5),
                    v = pow(s, 0.8) * PI;
                  x = R(4.4);
                  z = -2.3 + i * 1.15 + cos(v) * 0.24;
                  y = 1.08 + sin(v) * 0.26;
                  if (rnd() < 0.5) {
                    z = -2.3 + i * 1.15 + (rnd() < 0.5 ? 0.24 : -0.24);
                    y = 1.1;
                  }
                }
              } else {
                k = 3;
                const i = floor(q * 38),
                  X = -4.75 + (i * 9.5) / 37;
                if (r < 0.5) {
                  x = X;
                  z = R(3.25);
                  y = 3.9;
                  w = 0.8;
                } else if (r < 0.74) {
                  x = X;
                  z = 3.25;
                  y = 1.45 + s * 2.45;
                  w = 0.8;
                } else if (r < 0.84) {
                  x = 4.75;
                  z = R(3.25);
                  y = 1.45 + s * 2.45;
                  w = 0.55;
                } else {
                  const p = floor(s * 7),
                    v = rnd();
                  [x, y, z] = [
                    [v * 9.5 - 4.75, 3.9, 3.25],
                    [4.75, 3.9, v * 6.5 - 3.25],
                    [v * 9.5 - 4.75, 1.45, 3.25],
                    [4.75, 1.45, v * 6.5 - 3.25],
                    [4.75, 1.45 + v * 2.45, 3.25],
                    [-4.75, 1.45 + v * 2.45, 3.25],
                    [v * 9.5 - 4.75, 3.9, -3.25],
                  ][p];
                  w = 1.1;
                }
              }
              F1.set([k, x, y, z, w], j * 5);
            }
            return F1;
          })());
        const HL =
          PIC.gpu.hall ||
          (PIC.gpu.hall = (() => {
            const F1 = F32(N * 5),
              R = (v) => (rnd() * 2 - 1) * v;
            for (let j = 0; j < N; j++) {
              const m = rnd(),
                r = rnd(),
                s = rnd(),
                row = floor(rnd() * 4),
                i = floor(rnd() * 14),
                x0 = -8.75 + i * 1.25,
                zc = -6 + row * 4;
              let x,
                y,
                z,
                w = 1;
              if (m < 0.26) {
                x = x0 + (r < 0.5 ? 0.04 : 1.21);
                y = s * 3.2;
                z = zc + 0.75;
                w = 0.9;
              } else if (m < 0.4) {
                const e1 =
                  r < 0.4
                    ? [s * 17.5 - 8.75, 3.2, zc + 0.75]
                    : r < 0.8
                      ? [s * 17.5 - 8.75, 3.2, zc - 0.75]
                      : [x0, 3.2, zc + (s * 2 - 1) * 0.75];
                [x, y, z] = e1;
                w = 0.95;
              } else if (m < 0.5) {
                const v = s;
                [x, y, z] =
                  r < 0.34
                    ? [8.75, v * 3.2, zc + 0.75]
                    : r < 0.6
                      ? [8.75, v * 3.2, zc - 0.75]
                      : r < 0.8
                        ? [8.75, 3.2, zc + (v * 2 - 1) * 0.75]
                        : [8.75, 0, zc + (v * 2 - 1) * 0.75];
                w = 1;
              } else if (m < 0.86) {
                const k = floor(r * 9);
                x = x0 + 0.16 + floor(s * 7) * 0.155 + R(0.03);
                y = 0.32 + k * 0.32 + R(0.03);
                z = zc + 0.75;
                w = 0.85;
              } else if (m < 0.96) {
                x = s * 18.4 - 9.2;
                y = 4.15;
                z = zc + (r < 0.5 ? 0.22 : -0.22);
                w = 0.7;
              } else {
                x = R(9.6);
                z = -8 + floor(r * 9) * 2;
                y = 0;
                w = 0.4;
              }
              F1.set([x, y, z, w, row], j * 5);
            }
            return F1;
          })());
        const TK =
          PIC.gpu.tk ||
          (PIC.gpu.tk = (() => {
            const q = [],
              W1 = [40, 58, 30, 66, 44, 26, 62, 36, 50, 72, 28, 46, 60, 34, 54, 40];
            let x = 716,
              y = 262,
              c = 0;
            for (const w of W1) {
              if (x + w > 964) {
                x = 716;
                y += 44;
              }
              q.push([x, y, w, c, (c += w)]);
              x += w + 12;
            }
            for (const v of q) {
              v[3] /= c;
              v[4] /= c;
            }
            q.of = Uint8Array.from({ length: N }, (_, j) => {
              const v = (u[j] * 3.7 + a[j] * 5.1) % 1;
              let i = 0;
              while (i < q.length - 1 && v > q[i][4]) i++;
              return i;
            });
            return q;
          })());
        const open = sm((t - 0.95) / 0.6) * (1 - sm((t - 2.3) / 0.5)),
          w0 = 0.74 + 0.07 * sin(t * 0.5),
          c1 = cos(w0),
          s1 = sin(w0),
          cp = 0.85,
          sp = 0.527,
          up = [-3.3, -0.75, 1.9, 4.5].map((v) => v * open),
          S1 = 71 - 25 * open;
        const hid = (k, X, Y) => {
          for (let q = k + 1; q < 4; q++) {
            const [hx, hz, y0, y1] = LAY[q];
            for (const h of q === 3 ? [y0, (y0 + y1) / 2, y1] : [y0, y1]) {
              const D1 = (Y + (h + up[q]) * cp) / sp,
                x = X * c1 + D1 * s1,
                z = D1 * c1 - X * s1;
              if (abs(x) < hx - 0.03 && abs(z) < hz - 0.03) return 1;
            }
          }
          return 0;
        };
        const hidRow = (row, X, Y) => {
          for (let q = row + 1; q < 4; q++)
            for (const h of [0.05, 1.1, 2.15, 3.2]) {
              const D1 = (Y + h * cp) / sp,
                x = X * c1 + D1 * s1,
                z = D1 * c1 - X * s1;
              if (abs(x) < 8.73 && abs(z + 6 - q * 4) < 0.74) return 1;
            }
          return 0;
        };
        const zv = sm((t - 2.62) / 1.5),
          shrink = pow(0.03, zv),
          AX = [1.45, 1.92, 6.75],
          pa = [AX[0] * c1 - AX[2] * s1, -AX[1] * cp + (AX[0] * s1 + AX[2] * c1) * sp],
          HS = 43,
          HC = [500, 470],
          fin = [HC[0] + pa[0] * HS, HC[1] + pa[1] * HS],
          ax1 = 500 + (fin[0] - 500) * zv,
          ay1 = 505 + (fin[1] - 505) * zv,
          Zh = (HS * shrink) / 0.03,
          left = cl(shrink * 1.25 - 0.02);
        const T3 = 6.55,
          fw = (t - T3 - 0.85) / 0.85,
          wx = 84 + fw * 300,
          KV = T3 + 1.62,
          D0 = T3 + 2.05,
          pt = 0.31,
          pn = (t - D0) / pt,
          pi = floor(pn),
          pf = fr(pn),
          wd = 452 + pf * 215,
          run = pn >= 0 && pn < 10,
          gone = cl((t - 12.5) / 1.1);
        const PX = [132, 184, 236, 288, 340],
          DXX = [500, 544, 588, 632],
          sync = exp(-pow((t - 6.25) / 0.16, 2));
        for (let j = 0; j < N; j++) {
          const i = j * 5,
            ro = e[j],
            g2 = fr(j * 0.618034),
            hall = t > 2.6 && g2 > left && !gone;
          let px1 = 500,
            py1 = 505,
            sz = 0,
            h = 0;
          if (!hall || gone) {
            const k = G1[i],
              x = G1[i + 1],
              y = G1[i + 2],
              z = G1[i + 3],
              wt = G1[i + 4],
              X = x * c1 - z * s1,
              Y = -(y + up[k]) * cp + (x * s1 + z * c1) * sp,
              SZ = S1 * (gone ? 1 : shrink);
            px1 = (gone ? 500 : ax1) + X * SZ;
            py1 = (gone ? 505 : ay1) + (Y + 1.35 * (1 - open) + 0.5 * open) * SZ;
            sz = (zv > 0.55 && !gone) || !hid(k, X, Y) ? wt * 0.98 : 0;
            const wave = (t - 0.1) * 17,
              far1 = 5.5 - x + abs(z) * 0.5,
              lit = k === 3 ? sm((t - 0.5 - (y - 1.45) * 0.11) / 0.14) : sm((wave - far1) / 1.2);
            if (t < 1.1 || gone) {
              sz *= 0.5 + 0.5 * (gone ? 0 : lit);
              if (!gone)
                h = k === 3 ? (abs(t - 0.5 - (y - 1.45) * 0.11) < 0.055 ? 1 : 0) : abs(wave - far1) < 0.9 ? 1 : 0;
            }
            if (open > 0.25 && k === 1 && y > 0.6)
              h = sin(t * 12 - abs(x) * 2.2 - floor(z * 3) * 1.7) > (y > 0.64 ? 0.75 : -0.1) ? 1 : 0;
            if (zv > 0.6 && !gone) h = 1;
          }
          let hx = px1,
            hy = py1,
            hs = sz,
            hh = h;
          if (t > 2.6 && t < 8.6 && hall) {
            const x = HL[i],
              y = HL[i + 1],
              z = HL[i + 2],
              w = HL[i + 3],
              row = HL[i + 4],
              X = x * c1 - z * s1,
              Y = -y * cp + (x * s1 + z * c1) * sp;
            hx = ax1 + (X - pa[0]) * Zh;
            hy = ay1 + (Y - pa[1]) * Zh;
            const inn = hx > 2 && hx < 998 && hy > 4 && hy < 822;
            hs = inn && !hidRow(y > 3.9 ? 3 : row, X, Y) ? w * (zv < 1 ? min(1.5, 0.7 + (0.3 * Zh) / HS) : 1) : 0;
            if (zv > 0.9) {
              if (y > 3.9) {
                const f1 = fr(x * 0.11 + (row % 2 ? 1 : -1) * t * 1.5 + row * 0.37);
                if (f1 < 0.13) {
                  hh = 1;
                  hs *= 1.7;
                } else hh = 0;
              } else if (abs(w - 0.85) < 0.01)
                hh =
                  sync > 0.3 || sin(floor((x + 8.75) / 1.25) * 1.9 + row * 2.3 + t * 9 + floor(y * 3.1) * 0.8) > 0.86
                    ? 1
                    : 0;
              else hh = sync > 0.5 ? 1 : 0;
            }
          }
          px1 = hx;
          py1 = hy;
          sz = hs;
          h = hh;
          if (t > T3 - 0.1) {
            const mv = sm((t - T3 - a[j] * 0.3) / 0.55),
              v0 = gone ? sm(gone * 1.4 - a[j] * 0.4) : 0;
            if (mv > 0) {
              let qx,
                qy,
                qs,
                qh = 0;
              const p = u[j],
                q = b[j];
              const sheet = (X0, cy, ht, sk) => {
                const m = (a[j] * 13.7) % 1;
                let U, V;
                if (m < 0.42) {
                  const r = p * 2 * (ht + 60);
                  if (r < ht) {
                    U = 0;
                    V = r / ht;
                  } else if (r < ht * 2) {
                    U = 1;
                    V = r / ht - 1;
                  } else {
                    V = r < ht * 2 + 60 ? 0 : 1;
                    U = (r - ht * 2 - (V ? 60 : 0)) / 60;
                  }
                } else {
                  const nr = floor(ht / 34);
                  U = (floor(p * 3) + 0.5) / 3 + (q - 0.5) * 0.13;
                  V = (floor((q * nr * 7.3) % nr) + 0.5) / nr + ((fr(p * 31) - 0.5) * 0.13 * 100) / ht;
                }
                qx = X0 + (U - 0.5) * 44;
                qy = cy + (V - 0.5) * ht - (U - 0.5) * sk;
                return m >= 0.42;
              };
              if (ro < 0.3) {
                const k = j % 5,
                  node = sheet(PX[k], 410, 330, 46),
                  on = abs(wx - qx) < 26 && fw > 0 && fw < 1.05;
                qs = on ? 1.25 : node ? 0.95 : 0.72;
                qh = on ? 1 : 0;
              } else if (ro < 0.45) {
                const k = j % 4,
                  node = sheet(DXX[k], 410, 190, 40),
                  on = run && abs(wd - qx) < 24;
                qs = on ? 1.2 : node ? 0.95 : 0.72;
                qh = on ? 1 : 0;
              } else if (ro < 0.56) {
                if (j % 5 < 4) {
                  const r1 = j % 6,
                    v = p;
                  qx = 86 + v * 276;
                  qy = 285 + r1 * 50 + (q - 0.5) * 2.4;
                  const on = fw > 0 && fw < 1.1 && qx < wx && wx - qx < 90;
                  qs = on ? 1.1 : 0.5;
                  qh = on ? 1 : 0;
                } else {
                  qx = 470 + p * 200;
                  qy = 410 + (q - 0.5) * 2.6;
                  const on = run && qx < wd && wd - qx < 60;
                  qs = on ? 1.15 : 0.55;
                  qh = on ? 1 : 0;
                }
              } else if (ro < 0.61) {
                const c0 = j % 18,
                  cc = c0 % 3,
                  rr = floor(c0 / 3),
                  go1 = sm((t - KV - (2 - cc) * 0.1 - rr * 0.02) / 0.42),
                  sx1 = 352,
                  dx1 = 408 + cc * 21,
                  dy1 = 285 + 62 + rr * 25;
                qx = sx1 + (dx1 - sx1) * go1 + (p - 0.5) * 14;
                qy = 285 + rr * 50 + (dy1 - 285 - rr * 50) * go1 + (q - 0.5) * 14;
                qs = go1 > 0 ? 1 : 0;
                const rd = run && abs(pf * 1.6 - (2 - cc) * 0.12 - 0.05) < 0.16;
                qh = (go1 > 0 && go1 < 1) || (rd && (rr + pi) % 3 === 0) ? 1 : 0;
              } else if (ro < 0.65) {
                const r1 = j % 6;
                qx = 56 + (p - 0.5) * (30 + ((r1 * 7) % 18));
                qy = 285 + r1 * 50 + (q - 0.5) * 18;
                qs = 1;
                qh = fw > -0.35 && fw < 0.12 ? 1 : 0;
              } else if (ro < 0.67) {
                const v = cl(pf * 2.2 - 0.02);
                qx = 660 + 52 * v + (p - 0.5) * 22;
                qy = 410 - sin(v * PI) * 20 + (q - 0.5) * 17;
                qs = pn >= 1 && pn < 11 && v < 1 ? 1.1 : 0;
                qh = 1;
              } else if (ro < 0.79) {
                const r = a[j] * 4,
                  sd = floor(r),
                  v = r - sd;
                if (p < 0.74) {
                  qx = 694 + (sd === 0 ? v * 294 : sd === 1 ? 294 : sd === 2 ? (1 - v) * 294 : 0) + (q - 0.5) * 6;
                  qy =
                    236 + (sd === 0 ? 0 : sd === 1 ? v * 256 : sd === 2 ? 256 : (1 - v) * 256) + (fr(q * 7) - 0.5) * 6;
                  qs = 1.05;
                } else if (p < 0.85) {
                  qx = 841 + (q - 0.5) * 42;
                  qy = 494 + v * 46;
                  qs = 0.85;
                } else {
                  qx = 841 + (q * 2 - 1) * 78;
                  qy = 542 + v * 10;
                  qs = 1;
                }
              } else {
                const k = TK.of[j],
                  [tx, ty, tw] = TK[k],
                  born = D0 + (k - 5) * pt + 0.12,
                  f1 = k < 6 ? 1 : cl((t - born) / 0.16);
                qx = 700 + (tx + a[j] * tw - 700) * f1;
                qy = 410 + (ty + q * 20 - 410) * f1;
                qs = f1 > 0 ? 1 : 0;
                qh = k >= 6 && t - born < 0.42 ? 1 : 0;
              }
              const m1 = mv * (1 - v0);
              if (!gone) {
                px1 = hx + (qx - hx) * m1;
                py1 = hy + (qy - hy) * m1;
                sz = m1 > 0.55 ? qs : max(hs, 0.3);
                h = m1 > 0.8 ? qh : 0;
              } else {
                px1 = hx + (qx - hx) * m1;
                py1 = hy + (qy - hy) * m1;
                if (m1 > 0.5) {
                  sz = qs;
                  h = qh && gone < 0.1 ? 1 : 0;
                }
              }
            }
          }
          put(j, px1, py1, sz, h);
        }
      },
    },
    violin: {
      box: [588, 1001],
      live: 1,
      think: [
        [1, 2],
        [3, 4],
      ],
      f: (t) => {
        const q = S.violin,
          n = N - floor(N * 0.2),
          ns = floor(N * 0.1),
          bow = sin(t * 1.9),
          loud = abs(cos(t * 1.9));
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const i = cloud('violin', j, n);
            put(j, q[i] * 0.245, q[i + 1] * 0.245, 0.95);
          } else if (j < n + ns) {
            const k = (j % 4) - 1.5,
              v = a[j],
              w = (26 - 14 * v) * k * 0.62,
              A1 = sin(PI * v) * sin(t * (46 + (j % 4) * 9)) * loud * 5;
            put(j, 152 + 303 * v + (w + A1) * 0.9, 772 - 610 * v + (w + A1) * 0.45, 1.1, 1);
          } else {
            const v = a[j] * 2 - 1,
              hair = j % 5 < 2,
              l = v * 300 + bow * 150,
              off = hair ? 0 : 18 + 11 * (1 - v * v) + (b[j] - 0.5) * 9,
              tip = abs(v) > 0.965 ? b[j] * 20 : 0;
            put(
              j,
              236 + l * 0.905 + (off + tip * hair) * 0.42,
              648 + l * 0.425 - (off + tip * hair) * 0.9,
              hair ? 0.8 : 1.15,
            );
          }
        }
      },
    },
    dog: {
      box: [760, 540],
      live: 1,
      think: [
        [3, 4],
        [1, 5],
      ],
      f: (t) => {
        const q = S.dog,
          m = q.length / 3,
          x0 = -180,
          y0 = -115,
          bob = sin(t * 11) * 3,
          G = o.G || [-60, W + 60, 0],
          Lg = [
            [300, 292, 0],
            [660, 292, 3.14],
            [346, 276, 3.14],
            [706, 276, 0],
          ].map(([hx, hy, p]) => {
            const f = t * 5.5 + p,
              x = sin(f) * 62,
              y = 290 - bob - max(0, cos(f)) * 46,
              d = min(360, hypot(x, y)),
              w = atan2(x, y) - acos((172 * 172 + d * d - 190 * 190) / (344 * d)),
              kx = 172 * sin(w),
              ky = 172 * cos(w),
              v = atan2(x - kx, y - ky);
            return [hx, hy + bob, cos(w), sin(w), hx + kx, hy + bob + ky, cos(v), sin(v)];
          });
        for (let j = 0; j < N; j++) {
          const i = floor((j * m) / N) * 3,
            r = q[i],
            x = q[i + 1] - 1000,
            y = q[i + 2] - 1000;
          if (r === 0) put(j, x + x0, y + bob + y0);
          else if (r === 9) {
            const A1 = G[0] + a[j] * G[2],
              B1 = G[1] - b[j] * G[2],
              w = B1 - A1;
            put(j, (A1 + ((((x * now.sx * 1.7 - t * 218 * now.sx) % w) + w) % w) - now.ox) / now.sx, y + y0);
          } else {
            const l = Lg[(r - 1) % 4],
              k = r > 4 ? 4 : 0;
            put(j, l[k] + x * l[k + 2] + y * l[k + 3] + x0, l[k + 1] - x * l[k + 3] + y * l[k + 2] + y0);
          }
        }
      },
    },
    gimbal: {
      live: 1,
      think: [
        [2, 4],
        [3, 6],
      ],
      f: (t) => {
        const n = floor(N * 0.68),
          rt = (p, w) => [p[0], p[1] * cos(w) - p[2] * sin(w), p[1] * sin(w) + p[2] * cos(w)],
          ry = (p, w) => [p[0] * cos(w) + p[2] * sin(w), p[1], p[2] * cos(w) - p[0] * sin(w)],
          ax = [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ],
          col = (m) => ax.map(m),
          C = [
            (p) => rt(ry(p, t * 0.45), 0.42),
            (p) => rt(ry(rt(p, t * 0.8 + 0.9), t * 0.45), 0.42),
            (p) => rt(ry(rt(ry(p, t * 1.15 + 0.6), t * 0.8 + 0.9), t * 0.45), 0.42),
          ].map(col),
          RR = [452, 362, 276],
          WW = [74, 62, 52];
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const k = j % 9 < 4 ? 0 : j % 9 < 7 ? 1 : 2,
              m = C[k],
              y = b[j],
              kind = e[j];
            let w = a[j] * 2 * PI,
              v = kind < 0.5 ? (y < 0.5 ? -0.5 : 0.5) : y - 0.5;
            if (kind > 0.86) w = (floor(a[j] * 40) / 40) * 2 * PI;
            const x = RR[k] * cos(w),
              y1 = RR[k] * sin(w),
              z = v * WW[k],
              X = x * m[0][0] + y1 * m[1][0] + z * m[2][0],
              Y = x * m[0][1] + y1 * m[1][1] + z * m[2][1],
              d = x * m[0][2] + y1 * m[1][2] + z * m[2][2],
              s = 1 / (1 - d / 2600);
            put(j, 500 + X * s, 500 + Y * s, 0.98 + d / 1000);
          } else {
            const p = solid(j, t, 162, 0.55, t * 0.7),
              s = 1 / (1 - p[2] / 2600);
            put(j, 500 + p[0] * s, 500 + p[1] * s, 0.72 + p[2] / 330, 1);
          }
        }
      },
    },
    seahorse: {
      box: [760, 1000],
      live: 1,
      think: [
        [2, 6],
        [3, 4],
      ],
      f: (t) => {
        const q =
            PIC.seahorse.pts ||
            (PIC.seahorse.pts = (() => {
              const X = [
                  [318, 196, 60],
                  [352, 262, 66],
                  [404, 352, 92],
                  [410, 446, 108],
                  [376, 540, 98],
                  [326, 622, 74],
                  [296, 700, 55],
                  [300, 776, 43],
                  [340, 842, 35],
                  [410, 868, 29],
                  [470, 836, 24],
                  [486, 776, 20],
                  [452, 732, 16],
                  [408, 740, 12],
                  [398, 774, 9],
                  [420, 792, 6],
                ],
                n = X.length - 1,
                cr = (p, q1, r, s, v) =>
                  0.5 *
                  (2 * q1 + (r - p) * v + (2 * p - 5 * q1 + 4 * r - s) * v * v + (3 * q1 - p - 3 * r + s) * v * v * v),
                C = (s) => {
                  const w = cl(s) * n,
                    i = min(n - 1, floor(w)),
                    v = w - i,
                    p = X[max(0, i - 1)],
                    q1 = X[i],
                    r = X[i + 1],
                    s1 = X[min(n, i + 2)];
                  return [0, 1, 2].map((m) => cr(p[m], q1[m], r[m], s1[m], v));
                },
                at = (s, w) => {
                  const p = C(s),
                    h = C(min(1, s + 0.004)),
                    l = C(max(0, s - 0.004)),
                    dx = h[0] - l[0],
                    dy = h[1] - l[1],
                    d = hypot(dx, dy) || 1;
                  return [p[0] - (dy / d) * w * p[2], p[1] + (dx / d) * w * p[2], p[2]];
                };
              const out = F32(N * 4),
                RG = 34;
              for (let j = 0; j < N; j++) {
                const k = j % 100,
                  r1 = a[j],
                  r2 = b[j],
                  r3 = e[j];
                let x,
                  y,
                  z = 1,
                  fin = 0;
                if (k < 34) {
                  const i = (floor(r1 * RG) + 0.5) / RG,
                    w = r2 * 2 - 1,
                    p = at(i + 0.011 * (1 - w * w), w * 1.03);
                  x = p[0];
                  y = p[1] + (r3 - 0.5) * 3;
                  z = 1.1;
                } else if (k < 52) {
                  const s = r1,
                    w = r2 < 0.5 ? -1 : 1,
                    p = at(s, w * (1 + 0.11 * pow(abs(sin(s * RG * PI)), 6) * (w > 0 ? 1 : 0.8)));
                  x = p[0] + (r3 - 0.5) * 4;
                  y = p[1] + (u[j] - 0.5) * 4;
                  z = 1.2;
                } else if (k < 68) {
                  const w = pow(r2, 0.55) * (r3 < 0.74 ? 1 : -1),
                    p = at(pow(r1, 1.25), w * 0.98);
                  x = p[0];
                  y = p[1];
                  z = 0.7;
                } else if (k < 78) {
                  const w = r1 * 6.283,
                    d = r3 < 0.45 ? 1 : sqrt(r2);
                  x = 332 + cos(w) * 74 * d;
                  y = 170 + sin(w) * 66 * d;
                  z = r3 < 0.45 ? 1.15 : 0.75;
                  if (hypot(x - 356, y - 158) < 27) {
                    const m = u[j] * 6.283;
                    x = 356 + cos(m) * 27;
                    y = 158 + sin(m) * 27;
                    z = 1.2;
                  }
                  if (j % 25 === 0) {
                    x = 356 + cos(w) * 9 * r2;
                    y = 158 + sin(w) * 9 * r2;
                    z = 1.3;
                  }
                } else if (k < 86) {
                  const v = r1,
                    w = 27 - 9 * sin(v * PI * 0.8) + (v > 0.88 ? 9 : 0),
                    m = r3 < 0.6 ? (r2 < 0.5 ? -1 : 1) : r2 * 2 - 1;
                  x = 388 + v * 178;
                  y = 184 + v * 62 + m * w;
                  if (v > 0.97) {
                    y = 246 + (r2 * 2 - 1) * 30;
                  }
                } else if (k < 90) {
                  const i = floor(r1 * 5),
                    v = r2,
                    w = -2.35 + i * 0.33;
                  x = 318 + cos(w) * (58 + v * (58 - abs(i - 2) * 10)) + (r3 - 0.5) * 9 * (1 - v);
                  y = 160 + sin(w) * (58 + v * (58 - abs(i - 2) * 10));
                } else if (k < 98) {
                  fin = 1 + r2;
                  const i = r3 < 0.7 ? floor(r1 * 13) / 12 : r1,
                    p = at(0.215 + i * 0.165, 1);
                  x = p[0];
                  y = p[1];
                  z = 0.85 + (r3 > 0.7 && r2 > 0.9 ? 0.5 : 0);
                  if (r3 > 0.82) fin = 1.985;
                  out[j * 4 + 2] = i;
                } else {
                  const v = r1 * 2 - 1;
                  x = 292 - r2 * 52 * (1 - v * v * 0.5);
                  y = 214 + v * 30 * r2;
                  z = 0.9;
                }
                out[j * 4] = x;
                out[j * 4 + 1] = y;
                out[j * 4 + 3] = fin ? -fin : z;
                if (!fin) out[j * 4 + 2] = 0;
              }
              return out;
            })()),
          w = t * 1.35;
        for (let j = 0; j < N; j++) {
          let x = q[j * 4],
            y = q[j * 4 + 1],
            z = q[j * 4 + 3],
            h = 0;
          if (z < 0) {
            const v = -z - 1,
              i = q[j * 4 + 2],
              m = v * (52 + 62 * sin((i * 0.84 + 0.08) * PI));
            x -= m;
            y += m * (0.05 + (i - 0.5) * 0.5) + sin(i * 15 - t * 17) * v * 13;
            z = 0.95;
            h = 1;
          }
          const k = (y - 380) / 620;
          put(j, x + 46 + sin(w - y / 230) * 34 * k + sin(w) * 8, y + sin(w * 1.0 + 1) * 13, z, h);
        }
      },
    },
  };
  return PIC;
};
