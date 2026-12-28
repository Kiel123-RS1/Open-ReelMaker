// One fuzzy riff and a lazy beat.
export default {
  name: 'garage',
  title: 'Garage riff',
  about: 'One fuzzy riff and a lazy beat.',
  goodFor: ['music', 'opinions', 'youth', 'energy'],
  bpm: 100,
  bars: 2,
  play(k, b) {
    [
      ['E2', 0],
      ['E2', 0.5],
      ['G2', 1],
      ['E2', 1.5],
      ['A2', 2.5],
      ['G2', 3],
      ['E2', 4],
      ['E2', 4.5],
      ['B2', 5],
      ['A2', 5.5],
      ['G2', 6.5],
      ['D2', 7],
    ].forEach(([q, t]) => {
      const f = k.hz(q) * 2;
      k.add(
        b(t),
        0.24,
        (s) => Math.tanh(5 * (Math.sin(6.283 * f * s) + 0.6 * Math.sin(9.42 * f * s))) * k.env(s, 0.003, 0.14),
        0.11,
      );
    });
    [0, 2.5, 4, 6.5].forEach((t) => k.kick(b(t), 0.5));
    [1, 3, 5, 7].forEach((t) => k.snare(b(t), 0.26));
    for (let i = 0; i < 8; i++) k.hat(b(i), 0.07, 0.08);
  },
};
