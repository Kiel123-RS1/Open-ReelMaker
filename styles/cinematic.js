// Wide black bars, teal shadows, warm skin, and a title set very small in a lot of space.
import { clip } from './_clip.js';
export default clip({
  name: 'cinematic',
  title: 'Cinema cut',
  about:
    'Your clips in wide bars with film colour, slow drift and small, calm titles. Looks like a trailer for something serious.',
  goodFor: ['weddings', 'travel', 'real estate', 'brands', 'music', 'trailers'],
  aka: ['cinematic', 'film look', 'letterbox', 'movie'],
  voiceStyle: 'documentary',
  music: 'lantern',
  captionAt: { y: 1500, size: 0.6 },
  sounds: { scene: 'none', number: 'thud', item: 'none', total: 'none', yes: 'none' },
  words: { font: 'Inter', y: 1505, w: 820, lines: 2, h: 130, max: 50, color: '#efe9dd', hot: '#ffffff' },
  edit({ s, x, K, clip, grade, grain, words, text, go }) {
    x.fillStyle = '#050506';
    x.fillRect(0, 0, s.W, s.H);
    const bar = s.i === 0 ? 1 - Math.min(1, s.t / 0.7) ** 0.5 : 0, // the bars close in at the very start
      y = K.mix(560, 0, bar),
      h = s.H - y * 2 - (bar ? 0 : 120);
    clip(0, y, s.W, h, { zoom: 1.12 + (s.i % 2 ? go : 1 - go) * 0.08, px: (s.i % 2 ? -1 : 1) * (go - 0.5) * 60 });
    grade(
      [
        ['soft-light', '#0f4a5c', 0.45],
        ['overlay', '#ff9d5c', 0.16],
        ['multiply', '#d6dce0', 0.5],
      ],
      [0, y, s.W, h],
    );
    x.save();
    x.beginPath();
    x.rect(0, y, s.W, h);
    x.clip();
    grain(30);
    x.restore();
    if (bar) return;
    words(
      { x: 140, y: 250, w: 800, h: 260 },
      {
        font: 'Gloock',
        titleFont: 'Inter',
        numberFont: 'Gloock',
        ink: '#efe9dd',
        hot: '#e8b27a',
        title: '#e8b27a',
        enter: 'cut',
        max: 84,
        itemMax: 56,
        minorMax: 36,
        numberMax: 190,
        gap: 6,
        bullet: (q, n, cx, cy, r) => (
          (q.fillStyle = '#e8b27a'),
          (q.font = `${r}px "Inter"`),
          q.fillText(n, cx - r * 0.4, cy + r * 0.35)
        ),
        strike: (q, a, yy, w) => ((q.fillStyle = '#e8b27a'), q.fillRect(a, yy, w, 3)),
      },
    );
    if (s.i === 0) {
      x.save();
      x.letterSpacing = '14px';
      text((s.handle || '').replace('@', '').toUpperCase(), 540, 1690, '500 30px "Inter"', 'rgba(239,233,221,.6)', 'center');
      x.restore();
    }
  },
});
