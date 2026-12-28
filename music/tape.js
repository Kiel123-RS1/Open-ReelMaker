// Wobbly keys off an old cassette.
export default {
  name: 'tape',
  title: 'Old cassette',
  about: 'Wobbly keys off an old cassette.',
  goodFor: ['nostalgia', 'study', 'late night', 'relationships'],
  bpm: 80,
  bars: 4,
  play(k, b) {
    [
      ['A3', 'C#4', 'E4', 'G#4'],
      ['F#3', 'A3', 'C#4', 'E4'],
      ['D3', 'F#3', 'A3', 'C#4'],
      ['E3', 'G#3', 'B3', 'D4'],
    ].forEach((c, i) => {
      c.forEach((q, z) => {
        const f = k.hz(q),
          len = 2.6;
        let ph = 0;
        k.add(
          b(i * 4) + z * 0.01,
          len,
          (t) => {
            ph += (f * (1 + 0.004 * Math.sin(t * 5.2 + i))) / 48000;
            return (Math.sin(6.283 * ph) + 0.3 * Math.sin(12.566 * ph)) * k.env(t, 0.02, 1) * Math.min(1, (len - t) * 8);
          },
          0.08,
          (z - 1.5) * 0.2,
        );
      });
      k.kick(b(i * 4), 0.4);
      k.kick(b(i * 4 + 2.5), 0.3);
      k.rim(b(i * 4 + 1), 0.12);
      k.rim(b(i * 4 + 3), 0.12);
    });
    const z = k.noise(0.5, 0.3);
    k.add(0, k.seconds, () => z(), 0.012);
  },
};
