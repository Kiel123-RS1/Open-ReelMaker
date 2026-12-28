// A wind-up toy piano, slightly late on purpose.
export default {
  name: 'toybox',
  title: 'Toy piano',
  about: 'A wind-up toy piano, slightly late on purpose.',
  goodFor: ['kids', 'christmas', 'childhood', 'playful'],
  bpm: 92,
  bars: 4,
  play(k, b) {
    [
      ['E5', 0],
      ['G5', 0.5],
      ['C6', 1],
      ['G5', 2],
      ['A5', 4],
      ['F5', 4.5],
      ['C6', 5],
      ['A5', 6],
      ['G5', 8],
      ['E5', 8.5],
      ['D5', 9],
      ['G5', 10],
      ['E5', 12],
      ['D5', 12.5],
      ['C5', 13],
    ].forEach(([q, t]) => k.bell(b(t) + k.rand() * 0.012, q, { len: 0.8, vol: 0.09, pan: 0.15 }));
    [
      ['C4', 0],
      ['F3', 4],
      ['G3', 8],
      ['C4', 12],
    ].forEach(([q, t]) => {
      k.keys(b(t), q, { vol: 0.13 });
      k.keys(b(t + 2), q, { vol: 0.09 });
    });
    for (let i = 0; i < 16; i++) k.rim(b(i), 0.035);
  },
};
