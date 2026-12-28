// Slow, open piano chords.
export default {
  name: 'piano',
  title: 'Open piano',
  about: 'Slow, open piano chords.',
  goodFor: ['reflections', 'love', 'loss', 'real estate'],
  bpm: 66,
  bars: 4,
  play(k, b) {
    [
      ['F2', 'C4', 'G4', 'A4'],
      ['D2', 'A3', 'F4', 'E5'],
      ['Bb1', 'F3', 'D4', 'C5'],
      ['C2', 'G3', 'E4', 'D5'],
    ].forEach((c, i) =>
      c.forEach((q, z) =>
        k.keys(b(i * 4) + z * 0.05 + (z === 3 ? b(1.5) - b(0) : 0), q, {
          len: 3.4,
          vol: z ? 0.1 : 0.16,
          bright: 0.6,
          pan: (z - 1.5) * 0.25,
        }),
      ),
    );
  },
};
