export const photo =
  (key, box) =>
  ({ N, b, e, put, cloud, S }) => ({
    [key]: {
      box,
      live: 1,
      think: [
        [2, 3],
        [3, 5],
      ],
      f: (t) => {
        const q = S[key];
        for (let j = 0; j < N; j++) {
          const i = cloud(key, j, N),
            x = q[i] / 10,
            y = q[i + 1] / 10,
            w = Math.max(0, Math.sin((x + y * 0.3) / 230 - t * 1.4)) ** 18;
          put(j, x + (b[j] - 0.5) * 2.4, y + (e[j] - 0.5) * 2.4 - w * 7, 0.92 + w * 0.4);
        }
      },
    },
  });
