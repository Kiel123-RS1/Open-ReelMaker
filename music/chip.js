// Two square waves and a triangle, like an old console.
export default {
  name: 'chip',
  title: '8-bit',
  about: 'Two square waves and a triangle, like an old console.',
  goodFor: ['games', 'tech', 'nostalgia'],
  bpm: 132,
  bars: 4,
  play(k, b) {
    const L = [
      'E5',
      0,
      'G5',
      'A5',
      0,
      'G5',
      'E5',
      'D5',
      'C5',
      0,
      'D5',
      'E5',
      0,
      'D5',
      'B4',
      0,
      'A4',
      0,
      'C5',
      'E5',
      0,
      'D5',
      'C5',
      'D5',
      'E5',
      0,
      'G5',
      'E5',
      0,
      'D5',
      0,
      0,
    ];
    L.forEach((q, i) => q && k.square(b(i / 2), q, { len: 0.15, vol: 0.035, duty: 0.25, pan: 0.2 }));
    ['A2', 'A2', 'F2', 'F2', 'C3', 'C3', 'G2', 'G2'].forEach((q, i) =>
      [0, 1].forEach((t) => k.bass(b(i * 2 + t), q, { len: 0.18, vol: 0.24 })),
    );
    for (let i = 0; i < 16; i++) {
      k.hat(b(i + 0.5), 0.05);
      if (i % 2) k.snare(b(i), 0.1);
    }
  },
};
