// Sand that thinks. Every picture is the same grains; a picture says where each grain belongs at time t:
//   put(grain, x, y, size, hot) on a board of 1000 x 1000, or the size the picture gives as its box (abs: in screen pixels).
//   live: it keeps moving. film: it starts once the sand has settled, and says how long it is. think: the two vibrating-plate figures on the way there.
//   S holds the point clouds from public/sand; a, b, e, u are four fixed random numbers per grain.
import { painter, clock } from './paint.js';

export default function sand(c, o) {
  const { W, H, D, N, R, O } = o,
    F = o.F || [1, 0, 0],
    n2 = N * 2,
    PI = Math.PI,
    { sin, cos, abs, min, max, hypot, floor, sqrt, exp, atan2, acos, pow } = Math;
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    sm = (v) => {
      v = cl(v);
      return v * v * (3 - 2 * v);
    },
    fr = (v) => v - floor(v);
  c.width = W * D;
  c.height = H * D;
  let sd = 9;
  const rnd = () => {
    sd = (sd + 0x6d2b79f5) | 0;
    let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const [a, b, e, u] = [0, 1, 2, 3].map(() => Float32Array.from({ length: N }, rnd)),
    F32 = (n) => new Float32Array(n),
    P = F32(n2),
    V = F32(n2),
    T = F32(n2),
    Q = F32(n2),
    Z = F32(N).fill(1),
    A = new Uint8Array(N),
    M = Uint16Array.from({ length: N }, (_, i) => i),
    L = F32(N),
    K = Float32Array.from({ length: N }, () => 0.03 + rnd() * 0.04),
    S = {};
  let sx = 1,
    ox = 0,
    oy = 0,
    time = 0,
    shown = 0,
    key = '',
    ph = 0,
    age = 0,
    lv = 0,
    rest = 0,
    last = 0,
    idle = 0,
    px = -999,
    py = 0,
    hot = 0,
    fx = W / 2,
    fy = H,
    PL = [0, 0, 1],
    md = [
      [1, 3],
      [2, 5],
    ],
    quick = 1;
  let fine = 1,
    low = Infinity;
  const known = {},
    put = (j, x, y, z = 1, h = 0) => {
      T[j * 2] = x * sx + ox;
      T[j * 2 + 1] = y * sx + oy;
      Z[j] = T[j * 2 + 1] > low ? 0 : z * fine;
      A[j] = h;
    };
  const cloud = (s, j, n) => {
    const q = S[s],
      m = q.length / 2,
      i = floor((j * m) / n);
    return i * 2;
  };
  const DX = F32(N),
    DY = F32(N),
    DZ = F32(N);
  for (let j = 0; j < N; j++) {
    const y = 1 - 2 * a[j],
      r = sqrt(1 - y * y),
      w = b[j] * 6.2832;
    DX[j] = r * cos(w);
    DY[j] = y;
    DZ[j] = r * sin(w);
  }
  const far = (k, x, y, z) => {
    x = abs(x);
    y = abs(y);
    z = abs(z);
    const m = max(x, y, z);
    return k === 0 ? 1 : k === 1 ? 0.8 / m : k === 2 ? 1.38 / (x + y + z) : 0.42 + 0.78 * pow(m, 9);
  };
  const solid = (j, t, r, ax, ay) => {
    const k = floor(t / 2.8),
      q = sm(((t % 2.8) - 2) / 0.8),
      x = DX[j],
      y = DY[j],
      z = DZ[j],
      f = far(k % 4, x, y, z) * (1 - q) + far((k + 1) % 4, x, y, z) * q,
      c1 = cos(ay),
      s1 = sin(ay),
      c2 = cos(ax),
      s2 = sin(ax),
      X = x * c1 + z * s1,
      z1 = z * c1 - x * s1;
    return [X * f * r, (y * c2 - z1 * s2) * f * r, (y * s2 + z1 * c2) * f * r];
  };
  const now = {
      get sx() {
        return sx;
      },
      get ox() {
        return ox;
      },
    },
    env = { N, W, T, S, F, o, a, b, e, u, put, cloud, solid, fr, cl, sm, rnd, now },
    PIC = {},
    draw = painter(c, o);
  const fit = (p, x, y, w, h) => {
    const [bw, bh] = p.box || [1000, 1000];
    sx = min(w / bw, h / bh);
    ox = x + (w - bw * sx) / 2;
    oy = y + (h - bh * sx) / 2;
  };
  const box = (k) => {
    const p = PIC[k];
    if (p.abs) {
      sx = 1;
      ox = oy = 0;
    } else if (k === 'face') {
      sx = F[0] / 2400;
      ox = F[1];
      oy = F[2];
    } else {
      fit(p, ...(o.at?.[k] || O));
    }
  };
  env.inside = (k, x, y, w, h, size) => {
    const p = PIC[k],
      was = [sx, ox, oy, o.G];
    if (!p || p.abs) return false;
    x = ox + x * sx;
    o.G = [x, x + w * sx, 0];
    fine = size;
    low = oy + (y + h) * sx + 6;
    fit(p, x, oy + y * sx, w * sx, h * sx);
    p.f(p.film ? time % p.film : time);
    [sx, ox, oy, o.G] = was;
    fine = 1;
    low = Infinity;
    return true;
  };
  const fill = () => {
    box(key);
    PIC[key].f(time);
  };
  const hk = (x, y) => {
    let d = 0;
    for (let s = 64; s; s >>= 1) {
      const rx = x & s ? 1 : 0,
        ry = y & s ? 1 : 0;
      d += s * s * ((3 * rx) ^ ry);
      if (!ry) {
        if (rx) {
          x = 127 - x;
          y = 127 - y;
        }
        const t = x;
        x = y;
        y = t;
      }
    }
    return d;
  };
  const order = (B) => {
    const q = new Uint32Array(N),
      k = 127 / max(W, H);
    for (let i = 0; i < N; i++)
      q[i] = (hk(cl(B[i * 2] * k, 0, 127) | 0, cl(B[i * 2 + 1] * k, 0, 127) | 0) * 16384 + i) >>> 0;
    q.sort();
    return q;
  };
  const pour = () => {
    fill();
    const p = order(P),
      q = order(T);
    let lo = 1e9,
      hi = -1e9;
    for (let i = 0; i < N; i++) M[p[i] & 16383] = q[i] & 16383;
    for (let j = 0; j < N; j++) {
      lo = min(lo, T[j * 2 + 1]);
      hi = max(hi, T[j * 2 + 1]);
    }
    for (let i = 0; i < N; i++) L[i] = (((hi - T[M[i] * 2 + 1]) / (hi - lo + 1)) * 0.75 + a[i] * 0.16) * quick;
    Q.set(T);
    ph = 2;
    age = 0;
  };
  const step = () => {
    time += 1 / 60;
    age += 1 / 60;
    if (!ph) shown += 1 / 60;
    hot--;
    if (ph && PIC[key].film) time = 0;
    if (ph === 1) {
      const m = age < 0.78 ? md[0] : md[1],
        sg = age < 0.78 ? -1 : 1,
        m1 = m[0] * PI,
        n1 = m[1] * PI,
        [x0, y0, s] = PL,
        G = (2.5 * s) / 400 / (m[0] + m[1]),
        J = (5.2 * s) / 400,
        wave = 40 + age * 1500,
        r0 = floor(age * 977);
      for (let i = 0; i < N; i++) {
        const k = i * 2,
          x = P[k],
          y = P[k + 1];
        if (hypot(x - fx, y - fy) > wave) continue;
        const p = (x - x0) / s,
          q = (y - y0) / s;
        let X = 0,
          Y = 0;
        if (p < 0 || p > 1 || q < 0 || q > 1) {
          X = (x0 + cl(p, 0.02, 0.98) * s - x) * 0.07;
          Y = (y0 + cl(q, 0.02, 0.98) * s - y) * 0.07;
        } else {
          const cu = cos(n1 * p),
            cv = cos(m1 * q),
            du = cos(m1 * p),
            dv = cos(n1 * q),
            f = cu * cv + sg * du * dv;
          X = -f * (-n1 * sin(n1 * p) * cv - sg * m1 * sin(m1 * p) * dv) * G + (a[(i + r0) % N] - 0.5) * abs(f) * J;
          Y = -f * (-m1 * cu * sin(m1 * q) - sg * n1 * du * sin(n1 * q)) * G + (b[(i + r0) % N] - 0.5) * abs(f) * J;
        }
        V[k] = (V[k] + X) * 0.82;
        V[k + 1] = (V[k + 1] + Y) * 0.82;
        P[k] += V[k];
        P[k + 1] += V[k + 1];
      }
      if (age > 1.42) pour();
      return;
    }
    const li = PIC[key].live,
      hold = ph ? 0 : li ? min(1, (lv += 0.03)) : 0,
      rr = o.finger || 28;
    if (ph === 2 && age > 1.25) {
      ph = 0;
      lv = 0;
    }
    for (let i = 0; i < N; i++) {
      const k = i * 2,
        j = M[i] * 2,
        dx = P[k] - px,
        dy = P[k + 1] - py,
        d = dx * dx + dy * dy;
      if (d < rr * rr) {
        const l = sqrt(d) + 0.1,
          f = (1 - l / rr) * 2.6;
        V[k] += (dx / l) * f;
        V[k + 1] += (dy / l) * f;
      }
      const w = ph ? age - L[i] : 1;
      if (w < 0) {
        V[k] *= 0.8;
        V[k + 1] *= 0.8;
        P[k] += V[k];
        P[k + 1] += V[k + 1];
        continue;
      }
      if (abs(T[j] - Q[j]) + abs(T[j + 1] - Q[j + 1]) > 70 && !ph) {
        P[k] = T[j];
        P[k + 1] = T[j + 1];
        V[k] = V[k + 1] = 0;
        continue;
      }
      const s = K[i] * min(1, 0.25 + w * 2.4) * 1.5 + hold * 0.3,
        z = 0.82 - hold * 0.4;
      V[k] = (V[k] + (T[j] - P[k]) * s) * z;
      V[k + 1] = (V[k + 1] + (T[j + 1] - P[k + 1]) * s) * z;
      P[k] += V[k];
      P[k + 1] += V[k + 1];
    }
  };
  const paint = () => draw(P, M, Z, A, ph === 1);
  const go = (now) => {
    rest = min(50, rest + now - (last || now));
    last = now;
    if (!key || o.v?.asleep) {
      rest = 0;
      return;
    }
    const li = PIC[key].live,
      on = typeof li === 'function' ? li(time) : li;
    if (!ph && !on && hot <= 0 && ++idle > 150) {
      if (rest >= 16.6) {
        time += floor(rest / 16.6) / 60;
        shown += floor(rest / 16.6) / 60;
        rest %= 16.6;
      }
      return;
    }
    if (ph || on || hot > 0) idle = 0;
    let k = 0;
    while (rest >= 16.6) {
      rest -= 16.6;
      if (ph !== 1 && !k) {
        Q.set(T);
        fill();
      }
      step();
      k = 1;
    }
    if (k) paint();
  };
  const stop = clock(go);
  return {
    S,
    known,
    add(more) {
      Object.assign(PIC, more(env));
    },
    has: (k) => k in PIC,
    shift(dy) {
      if (!dy) return;
      for (let i = 1; i < n2; i += 2) P[i] += dy;
      paint();
    },
    begin(k, from, dy = 0) {
      key = k;
      known[k] = 1;
      if (from) {
        ({ time, shown } = from);
        Object.assign(known, from.known);
        P.set(from.P);
        M.set(from.M);
        for (let i = 1; i < n2; i += 2) P[i] += dy;
      }
      fill();
      Q.set(T);
      if (!from) {
        for (let i = 0; i < n2; i++) P[i] = T[i] + (rnd() - 0.5) * 70;
        for (let i = 0; i < N; i++) M[i] = i;
      }
      lv = 0;
      paint();
    },
    show(k, x, y, again, how) {
      if (k === key && !again) return;
      shown = 0;
      const was = ph;
      key = k;
      time = 0;
      if (x !== undefined) {
        fx = x;
        fy = y;
      } else {
        fx = W / 2;
        fy = H;
      }
      const p = PIC[k];
      box(k);
      const B = o.at?.[k] || O,
        s = max(B[2], B[3]) * 0.97;
      PL = [B[0] + B[2] / 2 - s / 2, B[1] + B[3] / 2 - s / 2, s];
      md = p.think || [
        [1, 3],
        [2, 5],
      ];
      if (how === 2) {
        for (let i = 0; i < n2; i++) V[i] += (rnd() - 0.5) * 26;
        quick = 0.35;
        pour();
      } else if (how === 1 || (known[k] && !again)) {
        quick = 0.5;
        pour();
      } else {
        quick = 1;
        if (was !== 1) age = 0;
        else age = min(age, 0.5);
        ph = 1;
      }
      known[k] = 1;
    },
    point(x, y) {
      px = x;
      py = y;
      hot = 120;
    },
    away() {
      px = -999;
      hot = 120;
    },
    get now() {
      return { P, M, time, shown, known };
    },
    get key() {
      return key;
    },
    get time() {
      return time;
    },
    get shown() {
      return shown;
    },
    get ended() {
      return !ph && time >= PIC[key].film;
    },
    wake() {
      idle = 0;
      hot = 120;
    },
    free() {
      stop();
    },
  };
}
