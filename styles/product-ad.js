// The clip lives inside a shape on a flat colour, and the shape changes with every phrase.
import { clip } from './_clip.js';
const SETS = [
  ['#ff5c35', '#fff1e0', '#1c1230'],
  ['#1f3d2f', '#f4e9c9', '#ffb03a'],
  ['#f3c6d3', '#5a1230', '#d7263d'],
  ['#2b2f8f', '#e9ecff', '#ffd23f'],
];
export default clip({
  name: 'product-ad',
  title: 'Product ad',
  about: 'Your product clip inside bold shapes on flat colour, with big prices and short claims. Clean and poster-like.',
  goodFor: ['products', 'small business', 'fashion', 'cosmetics', 'promos', 'launches'],
  aka: ['product ad', 'commercial', 'ad', 'promo'],
  voiceStyle: 'friend',
  music: 'funk',
  captionAt: { y: 1500, size: 0.72 },
  sounds: { scene: 'pop', number: 'coin', item: 'pop', total: 'coin', yes: 'pop' },
  words: (T) => ({
    font: 'RubikBold',
    y: 1590,
    w: 900,
    lines: 2,
    h: 160,
    max: 74,
    color: SETS[T.s.i % 4][1],
    hot: SETS[T.s.i % 4][2],
  }),
  edit({ s, x, clip, words, n, f }) {
    const [bg, ink, hot] = SETS[s.i % 4],
      kind = (n + s.i) % 4,
      pop = [0.82, 1.05, 0.985, 1][Math.min(3, f)],
      busy = s.blocks.filter((b) => !['photo', 'picture'].includes(b.kind)).length > 2,
      cy = busy ? 1090 : 960,
      R = (busy ? 360 : 430) * pop;
    x.fillStyle = bg;
    x.fillRect(0, 0, s.W, s.H);
    const path = (g) => (q) => {
      const r = R + g;
      if (kind === 0) q.arc(540, cy, r, 0, 7);
      else if (kind === 1) {
        q.moveTo(540 - r * 0.86, cy + r);
        q.lineTo(540 - r * 0.86, cy - r * 0.14);
        q.arc(540, cy - r * 0.14, r * 0.86, Math.PI, 0);
        q.lineTo(540 + r * 0.86, cy + r);
        q.closePath();
      } else if (kind === 2) q.roundRect(540 - r, cy - r * 0.86, r * 2, r * 1.72, 130);
      else {
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * 6.2832,
            w = r * (1 + 0.075 * Math.cos(a * 9 + s.time * 0.6));
          q.lineTo(540 + Math.cos(a) * w, cy + Math.sin(a) * w);
        }
        q.closePath();
      }
    };
    x.fillStyle = hot;
    x.beginPath();
    x.save();
    x.translate(26, 26);
    path(0)(x);
    x.restore();
    x.fill();
    clip(540 - R - 40, cy - R - 40, R * 2 + 80, R * 2 + 80, { path: path(0), zoom: 1.02 + (n % 2) * 0.12 });
    words(
      { x: 90, y: 230, w: 900, h: busy ? 440 : 290 },
      {
        font: 'ArchivoWide',
        titleFont: 'RubikBold',
        ink,
        hot,
        number: hot,
        amount: hot,
        enter: 'pop',
        max: 126,
        itemMax: 72,
        minorMax: 60,
        numberMax: 230,
        gap: 8,
      },
    );
    if (s.handle) {
      x.font = '38px "RubikBold"';
      x.fillStyle = ink;
      x.textAlign = 'center';
      x.fillText(s.handle, 540, 1790);
      x.textAlign = 'left';
    }
  },
});
