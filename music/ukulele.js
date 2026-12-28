// Island strum, no whistling.
export default {
  name: 'ukulele',
  title: 'Island strum',
  about: 'Island strum, no whistling.',
  goodFor: ['travel', 'summer', 'family', 'vlogs'],
  bpm: 100,
  bars: 4,
  play(k, b) {
    const C = [
        ['G4', 'C4', 'E4', 'C5'],
        ['G4', 'C4', 'E4', 'A4'],
        ['A4', 'C4', 'F4', 'A4'],
        ['G4', 'D4', 'G4', 'B4'],
      ],
      B = ['C2', 'A1', 'F2', 'G2'];
    C.forEach((c, i) => {
      const o = i * 4;
      [
        [0, 1],
        [1, 0.8],
        [1.5, 0.5],
        [2.5, 0.6],
        [3, 0.8],
        [3.5, 0.5],
      ].forEach(([t, v], j) =>
        c.forEach((q, z) =>
          k.pluck(b(o + t) + (j % 2 ? 3 - z : z) * 0.012, q, {
            ring: 0.986,
            tone: 0.6,
            len: 0.55,
            vol: 0.13 * v,
            pan: (z - 1.5) * 0.15,
          }),
        ),
      );
      k.bass(b(o), B[i], { len: 0.5, vol: 0.26 });
      k.bass(b(o + 2.5), B[i], { len: 0.3, vol: 0.2 });
      for (let e = 0; e < 8; e++) k.shaker(b(o + e / 2), e % 2 ? 0.05 : 0.025);
    });
  },
};
