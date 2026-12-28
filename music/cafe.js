// Brushes, upright bass, warm keys.
export default {
  name: 'cafe',
  title: 'Corner cafe',
  about: 'Brushes, upright bass, warm keys.',
  goodFor: ['food', 'coffee', 'mornings', 'lifestyle'],
  bpm: 88,
  bars: 4,
  play(k, b) {
    const C = [
      ['D2', ['F3', 'A3', 'C4', 'E4']],
      ['G2', ['F3', 'B3', 'D4', 'E4']],
      ['C2', ['E3', 'G3', 'B3', 'D4']],
      ['A2', ['G3', 'C#4', 'E4', 'Bb3']],
    ];
    const sw = 0.62;
    C.forEach(([r, n], i) => {
      const o = i * 4;
      [0, 2].forEach((t) => k.bass(b(o + t), r, { len: 0.5, vol: 0.3 }));
      k.bass(b(o + 3 + sw), r, { len: 0.2, vol: 0.18 });
      [0, 1 + sw].forEach((t, j) =>
        n.forEach((q, z) =>
          k.keys(b(o + t) + z * 0.006, q, { len: j ? 0.7 : 1.4, vol: 0.075, bright: 0.9, pan: (z - 1.5) * 0.2 }),
        ),
      );
      for (let e = 0; e < 4; e++) {
        k.shaker(b(o + e), 0.05);
        k.shaker(b(o + e + sw), 0.03);
      }
      [1, 3].forEach((t) => k.rim(b(o + t), 0.07));
    });
  },
};
