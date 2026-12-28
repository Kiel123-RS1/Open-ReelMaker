// A dry little bass line and a ticking rim. Suspicious.
export default {
  name: 'ticks',
  title: 'Ticking bass',
  about: 'A dry little bass line and a ticking rim. Suspicious.',
  goodFor: ['secrets', 'puzzles', 'suspense', 'money'],
  bpm: 96,
  bars: 2,
  play(k, b) {
    [
      ['E2', 0],
      ['E2', 1.5],
      ['G2', 2],
      ['A2', 3],
      ['E2', 4],
      ['D2', 5.5],
      ['B1', 6],
      ['D2', 7],
    ].forEach(([q, t]) => k.bass(b(t), q, { len: 0.28, vol: 0.34 }));
    for (let i = 0; i < 16; i++) k.rim(b(i / 2), i % 4 === 2 ? 0.17 : 0.06, i % 2 ? 0.35 : -0.35);
    [2.5, 6.75].forEach((t) => k.pluck(b(t), 'B4', { ring: 0.95, len: 0.2, vol: 0.16 }));
    k.kick(b(0), 0.3);
    k.kick(b(4), 0.3);
  },
};
