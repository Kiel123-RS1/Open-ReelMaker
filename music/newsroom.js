// Urgent strings-ish pulse with a teleprinter tick. Too serious for most topics, which is the joke.
export default {
  name: 'newsroom',
  title: 'Newsroom',
  about: 'Urgent strings-ish pulse with a teleprinter tick. Too serious for most topics, which is the joke.',
  goodFor: ['news', 'comedy', 'warnings'],
  bpm: 120,
  bars: 4,
  play(k, b) {
    ['C4', 'C4', 'Ab3', 'Bb3'].forEach((r, i) => {
      for (let e = 0; e < 8; e++) k.pluck(b(i * 4 + e / 2), r, { ring: 0.95, tone: 0.7, len: 0.16, vol: e % 4 ? 0.13 : 0.24 });
      k.bass(b(i * 4), ['C2', 'C2', 'Ab1', 'Bb1'][i], { len: 0.9, vol: 0.3 });
    });
    for (let i = 0; i < 64; i++) if ((i * 7) % 5 < 3) k.rim(b(i / 4), 0.03, 0.4);
    k.kick(b(0), 0.35);
    k.kick(b(8), 0.35);
  },
};
