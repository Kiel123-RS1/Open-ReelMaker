// Muted guitar and a shaker. Cheerful, stays out of the way.
export default {
  name: 'plucks',
  title: 'Muted guitar',
  about: 'Muted guitar and a shaker. Cheerful, stays out of the way.',
  goodFor: ['how-to', 'tips', 'explainers', 'anything'],
  bpm: 104,
  bars: 4,
  play(k, b) {
    const C = [
      ['A2', 'E3', 'A3', 'C#4'],
      ['D3', 'A3', 'D4', 'F#4'],
      ['A2', 'E3', 'A3', 'C#4'],
      ['E3', 'B3', 'E4', 'G#3'],
    ];
    C.forEach((c, i) => {
      const o = i * 4;
      k.bass(b(o), c[0], { len: 0.35, vol: 0.28 });
      k.bass(b(o + 2.5), c[0], { len: 0.2, vol: 0.2 });
      [0.5, 1, 1.5, 2.5, 3, 3.5].forEach((q, j) =>
        k.pluck(b(o + q), c[1 + ((j * 2 + i) % 3)], { ring: 0.965, tone: 0.45, len: 0.3, vol: 0.3, pan: j % 2 ? 0.3 : -0.3 }),
      );
      for (let e = 0; e < 8; e++) k.shaker(b(o + e / 2), e % 2 ? 0.07 : 0.035);
      k.rim(b(o + 1), 0.13);
      k.rim(b(o + 3), 0.13);
    });
  },
};
