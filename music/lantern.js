// Slow piano-like keys and a few guitar notes, with room for a story.
export default {
  name: 'lantern',
  title: 'Night guitar',
  about: 'Slow piano-like keys and a few guitar notes, with room for a story.',
  goodFor: ['stories', 'family', 'memories', 'night'],
  bpm: 68,
  bars: 8,
  play(k, b) {
    const bars = [
      ['D3', 'A3', 'F#4', 'E4'],
      ['B2', 'F#3', 'D4', 'C#4'],
      ['G2', 'D3', 'B3', 'A3'],
      ['A2', 'E3', 'C#4', 'B3'],
      ['D3', 'A3', 'F#4', 'A4'],
      ['F#2', 'C#3', 'A3', 'C#4'],
      ['G2', 'D3', 'B3', 'D4'],
      ['A2', 'E3', 'C#4', 'E4'],
    ];
    bars.forEach((n, i) => {
      const t = i * 4,
        late = () => k.rand() * 0.02;
      k.pluck(b(t) + late(), n[0], { len: 3, vol: 0.26, tone: 0.35, ring: 0.997 });
      k.pluck(b(t + 1) + late(), n[1], { len: 2.4, vol: 0.17, tone: 0.45, pan: -0.2, ring: 0.996 });
      k.pluck(b(t + 1.5) + late(), n[2], { len: 2.2, vol: 0.15, tone: 0.5, pan: 0.2, ring: 0.996 });
      k.pluck(b(t + 2.5) + late(), n[1], { len: 2, vol: 0.13, tone: 0.45, pan: -0.2, ring: 0.996 });
      k.pluck(b(t + 3) + late(), n[3], { len: 1.8, vol: 0.14, tone: 0.5, pan: 0.25, ring: 0.996 });
      if (i % 2 === 0) k.pad(b(t), [n[0], n[1], n[2]], { len: b(8), vol: 0.035, cut: 0.025 });
    });
    [
      ['F#5', 10],
      ['E5', 11],
      ['D5', 12],
      ['A5', 25],
      ['G5', 26.5],
      ['F#5', 28],
    ].forEach(([q, t]) => k.keys(b(t), q, { len: 2.4, vol: 0.075, bright: 0.7, pan: 0.1 }));
  },
};
