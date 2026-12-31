const { sin, cos, floor, sqrt, PI } = Math;

export default ({ N, S, o, a, b, e, put, cloud }) => {
  const PIC = {
    plate: {
      box: [607, 1000],
      live: 1,
      f: (t) => {
        const v = o.v.plate,
          q = S['m' + v.mode],
          E1 = S.edge,
          n = floor(N * 0.2),
          am = (v.amp = (v.amp || 0) * 0.965);
        for (let j = 0; j < N; j++) {
          if (j < n) {
            const i = cloud('edge', j, n);
            put(j, E1[i] / 10 + (b[j] - 0.5) * 4, E1[i + 1] / 10 + (e[j] - 0.5) * 4, 1.05);
          } else {
            const i = floor(((j - n) * (q.length / 2)) / (N - n)) * 2;
            put(
              j,
              q[i] / 10 + (b[j] - 0.5) * 3 + (a[(j * 7 + floor(t * 60) * 13) % N] - 0.5) * am * 34,
              q[i + 1] / 10 + (e[j] - 0.5) * 3 + (b[(j * 5 + floor(t * 60) * 17) % N] - 0.5) * am * 34,
              1,
            );
          }
        }
      },
    },
    wheel: {
      live: 1,
      think: [
        [3, 5],
        [4, 4],
      ],
      f: (t) => {
        const v = o.v.wheel,
          L = v.dots,
          ND = L.length / 5,
          R1 = (q) => 80 + (400 * q) / 44;
        v.turn += (v.to - v.turn) * 0.11;
        v.mix += (v.way - v.mix) * 0.08;
        v.amp *= 0.972;
        for (let k = 0; k < 4; k++) {
          v.rad[k] += (v.strings[k] - v.rad[k]) * 0.08;
          v.ring[k] *= 0.982;
        }
        const sum = v.rad[0] + v.rad[1] + v.rad[2] + v.rad[3] + 36;
        for (let j = 0; j < N; j++) {
          const m = j % 50;
          if (m < 38) {
            const d = ((floor(j / 50) * 38 + m) % ND) * 5,
              on = L[d + 3] === v.sel,
              lit = on && L[d + 4] === v.note,
              rg = L[d + 2] > 1 ? 1 : 0,
              h = rg * (L[d + 2] === 4 ? 1 : L[d + 2] === 2 ? 1 - v.mix : v.mix),
              r = sqrt(a[j]) * (on ? (lit ? 30 : 11 + h * 6) : 2.4 + h * 4.2),
              w = b[j] * 2 * PI,
              A1 = L[d] + v.turn,
              q = R1(L[d + 1]);
            put(
              j,
              500 + q * cos(A1) + r * cos(w),
              500 + q * sin(A1) + r * sin(w),
              on ? 1.05 : 0.62 + h * 0.48,
              on ? 1 : 0,
            );
          } else if (m < 46) {
            let p = b[j] * sum,
              k = 0;
            while (k < 3 && p > v.rad[k] + 9) {
              p -= v.rad[k] + 9;
              k++;
            }
            const w = a[j] * 2 * PI,
              g1 = v.ring[k],
              q = R1(v.rad[k]) + (e[j] - 0.5) * 2.6 + sin(w * 9) * sin(t * (30 + k * 7)) * g1 * 11;
            put(j, 500 + q * cos(w), 500 + q * sin(w), 0.5 + g1 * 0.5, g1 > 0.16 ? 1 : 0);
          } else {
            const s = a[j],
              x = (sin(PI * s) * sin(t * 52) + 0.4 * sin(2 * PI * s) * sin(t * 97)) * v.amp * 13;
            put(j, 500 + x + (b[j] - 0.5) * 2.4, 566 + s * 424, 0.62, 1);
          }
        }
      },
    },
  };
  return PIC;
};
