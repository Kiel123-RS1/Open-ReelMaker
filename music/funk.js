// Slap-ish bass and a tight kit.
export default {
  name: 'funk',
  title: 'Tight funk',
  about: 'Slap-ish bass and a tight kit.',
  goodFor: ['fashion', 'food', 'confidence', 'promos'],
  bpm: 108,
  bars: 2,
  play(k, b) {
    [
      ['E2', 0],
      ['E2', 0.75],
      ['E3', 1.25],
      ['D3', 1.75],
      ['E2', 2.5],
      ['G2', 3],
      ['A2', 3.5],
      ['E2', 4],
      ['E3', 5.25],
      ['D3', 5.75],
      ['B2', 6.5],
      ['A2', 7],
      ['G2', 7.5],
    ].forEach(([q, t]) => k.bass(b(t), q, { len: 0.17, vol: 0.36 }));
    [0, 2.5, 4, 6.75].forEach((t) => k.kick(b(t), 0.45));
    [1, 3, 5, 7].forEach((t) => k.snare(b(t), 0.24));
    for (let i = 0; i < 16; i++) k.hat(b(i / 2), i % 2 ? 0.07 : 0.05);
    [1.5, 3.75, 5.5, 7.75].forEach((t) =>
      ['G4', 'B4', 'D5'].forEach((q) => k.pluck(b(t), q, { ring: 0.93, len: 0.12, vol: 0.13 })),
    );
  },
};
