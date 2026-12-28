// Cartoon walk: tuba-ish bass, off-beat plucks, a small bell answer.
export default {
  name: 'bounce',
  title: 'Cartoon walk',
  about: 'Cartoon walk: tuba-ish bass, off-beat plucks, a small bell answer.',
  goodFor: ['comedy', 'cartoons', 'kids'],
  bpm: 118,
  bars: 4,
  play(k, b) {
    const C = [
      ['C2', 'G2', ['E4', 'G4']],
      ['C2', 'G2', ['E4', 'A4']],
      ['F2', 'C2', ['F4', 'A4']],
      ['G2', 'D2', ['F4', 'B4']],
    ];
    C.forEach(([r, f, n], i) => {
      const o = i * 4;
      k.bass(b(o), r, { len: 0.26, vol: 0.38 });
      k.bass(b(o + 2), f, { len: 0.26, vol: 0.34 });
      [1, 3].forEach((t) => {
        n.forEach((q) => k.pluck(b(o + t), q, { ring: 0.955, len: 0.2, vol: 0.2 }));
        k.hat(b(o + t), 0.05);
      });
      k.rim(b(o + 3.5), 0.1);
    });
    [
      ['G5', 6.5],
      ['E5', 7],
      ['G5', 14.5],
      ['C6', 15],
    ].forEach(([q, t]) => k.bell(b(t), q, { len: 0.5, vol: 0.06 }));
  },
};
