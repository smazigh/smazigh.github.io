const FIRST = { G: 0, A: 4, Bb: 6, 'B-': 7, C: 10, D: 14, 'E-': 17, F: 20 },
  LETTER = 'CDEFGAB',
  AT = [0, 4, 8, 10, 14, 18, 22];

// bend says how far a note is from its letter, in quarter tones: -1 half flat, -2 flat, 1 half sharp, 2 sharp
export function notes(first, steps) {
  if (!(first in FIRST)) throw new Error(`First is ${first}, but it can only be ${Object.keys(FIRST).join(', ')}`);
  const q = [FIRST[first]],
    l0 = LETTER.indexOf(first[0]);
  for (const s of steps.trim().split(/\s+/)) {
    if (!(+s > 0)) throw new Error(`Steps are numbers, not "${s}"`);
    q.push(q.at(-1) + +s);
  }
  if (q.length !== 8) throw new Error(`${q.length - 1} steps instead of 7`);
  return q.map((v, i) => {
    const l = (l0 + i) % 7;
    return { q: v, letter: LETTER[l], bend: ((v + 14 - AT[l] + 36) % 24) - 12 };
  });
}
