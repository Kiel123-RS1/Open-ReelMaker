// Just drums. Dry kick, clap and hats.
export default {
  name: 'drums',
  title: 'Dry drums',
  about: 'Just drums. Dry kick, clap and hats.',
  goodFor: ['sports', 'fitness', 'fast cuts', 'cars'],
  bpm: 112,
  bars: 2,
  play(k, b) {
    [0, 1.75, 2.5, 4, 5.5, 6.5].forEach((t) => k.kick(b(t), 0.6));
    [1, 3, 5, 7].forEach((t) => k.clap(b(t), 0.24));
    for (let i = 0; i < 16; i++) k.hat(b(i / 2), i % 2 ? 0.1 : 0.05, i === 11 ? 0.16 : 0.045);
    [
      ['F1', 0],
      ['F1', 2.5],
      ['Ab1', 4],
      ['F1', 6.5],
    ].forEach(([q, t]) => k.bass(b(t), q, { len: 0.4, vol: 0.32 }));
  },
};
