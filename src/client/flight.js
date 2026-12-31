const { PI, sin, cos, hypot, atan2, asin, sqrt, sign } = Math,
  R = 33;

export function road(stops) {
  const P = [],
    add = (x, y, s) => P.push([x, y, s]),
    C = stops.map((c, i) => ({ x: c[0], y: c[1], r: i ? (i === stops.length - 1 ? 52 : R) : 0, turn: i % 2 ? 1 : -1 }));
  if (C.length > 2) C.at(-1).turn = C.at(-2).turn;
  const rim = (c, h) => [c.x + c.r * c.turn * sin(h), c.y - c.r * c.turn * cos(h)];
  let arrive = 0;
  for (let i = 1; i < C.length; i++) {
    const a = C[i - 1],
      b = C[i],
      far = hypot(b.x - a.x, b.y - a.y),
      h = atan2(b.y - a.y, b.x - a.x) + asin(Math.max(-1, Math.min(1, (a.r * a.turn - b.r * b.turn) / far))),
      bow = far > 250 ? (cos(h) < -0.2 ? 0.42 : -0.16) : 0,
      h1 = h + bow,
      h2 = h - bow;
    if (i > 1) circle(a, arrive, h1, 2);
    const p = rim(a, h1),
      q = rim(b, h2),
      L = hypot(q[0] - p[0], q[1] - p[1]) * 0.38;
    for (let k = 0; k < 260; k++) {
      const t = k / 260,
        u = 1 - t,
        m = (z, d1, d2) =>
          u * u * u * p[z] + 3 * u * u * t * (p[z] + L * d1) + 3 * u * t * t * (q[z] - L * d2) + t * t * t * q[z];
      add(m(0, cos(h1), cos(h2)), m(1, sin(h1), sin(h2)), far > 250 ? 1.6 : 1.2);
    }
    arrive = h2;
  }
  circle(C.at(-1), arrive, arrive, 5, 40);
  return even(P);
  function circle(c, from, to, laps, end = c.r) {
    const a0 = atan2(-c.turn * cos(from), c.turn * sin(from));
    let d = (to - from) * c.turn;
    d = (((d % (2 * PI)) + 2 * PI) % (2 * PI)) + laps * 2 * PI;
    const n = Math.ceil(d * 30);
    for (let k = 0; k < n; k++) {
      const w = a0 + (c.turn * d * k) / n,
        r = c.r + ((end - c.r) * k) / n;
      add(c.x + r * cos(w), c.y + r * sin(w), 1);
    }
  }
}
function even(P, n = 1400) {
  const t = [0];
  for (let i = 1; i < P.length; i++) t.push(t[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / P[i][2]);
  const F = new Float32Array(n * 2),
    end = t.at(-1);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const q = (end * i) / (n - 1);
    while (k < t.length - 2 && t[k + 1] < q) k++;
    const f = (q - t[k]) / (t[k + 1] - t[k] || 1);
    F[i * 2] = P[k][0] + (P[k + 1][0] - P[k][0]) * f;
    F[i * 2 + 1] = P[k][1] + (P[k + 1][1] - P[k][1]) * f;
  }
  return F;
}
export function launch(stops, vx, vy) {
  let [x, y] = stops[0],
    hit = 0,
    i = 0;
  const P = [x, y],
    dt = 1 / 240,
    G = 22e6;
  for (; i < 2600 && !hit; i++) {
    let ax = 0,
      ay = 0;
    for (let k = 1; k < stops.length; k++) {
      const dx = stops[k][0] - x,
        dy = stops[k][1] - y,
        d2 = dx * dx + dy * dy,
        r = sqrt(d2 + 200);
      ax += (dx * G) / (r * r * r);
      ay += (dy * G) / (r * r * r);
      if (d2 < 6400) {
        ax -= vx * 6;
        ay -= vy * 6;
        if (d2 < 1900) hit = k;
      }
    }
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    P.push(x, y);
    if (x < -60 || x > 1130 || y < -120 || y > 1220) break;
  }
  const c = stops[hit];
  return {
    path: Float32Array.from(P),
    hit,
    secs: Math.max(1, i * dt * 1.15),
    w0: atan2(y - c[1], x - c[0]),
    r0: hypot(x - c[0], y - c[1]),
    dir: sign((x - c[0]) * vy - (y - c[1]) * vx) || 1,
  };
}
