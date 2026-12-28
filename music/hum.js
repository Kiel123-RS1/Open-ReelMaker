// A low electric hum with a slow pulse. For thinking.
export default {
  name: 'hum',
  title: 'Slow pulse',
  about: 'A low electric hum with a slow pulse. For thinking.',
  goodFor: ['thinking', 'tech', 'mysteries', 'science'],
  bpm: 84,
  bars: 4,
  play(k, b) {
    k.pad(b(0), ['A2', 'E3', 'B3'], { len: b(8) - b(0), vol: 0.09 });
    k.pad(b(8), ['F2', 'C3', 'G3'], { len: b(8) - b(0), vol: 0.09 });
    for (let i = 0; i < 32; i++) k.bass(b(i / 2), i < 16 ? 'A1' : 'F1', { len: 0.14, vol: i % 4 ? 0.12 : 0.22 });
    [
      ['E5', 3],
      ['B4', 7],
      ['G5', 11],
      ['E5', 14.5],
    ].forEach(([q, t]) => k.bell(b(t), q, { len: 1.6, vol: 0.04 }));
  },
};
