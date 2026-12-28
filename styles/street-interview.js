// A question on a card, a hand-held camera, and a name tag that sticks to whoever is talking.
import { clip } from './_clip.js';
const TAG = ['#ffdf3d', '#7fe3ff', '#ff9ecb', '#b8ff8a'];
export default clip({
  name: 'street-interview',
  title: 'Street interview',
  about: 'Questions on a card at the top, a hand-held sway, name tags and quick captions. For asking people things.',
  goodFor: ['interviews', 'comedy', 'opinions', 'culture', 'campus', 'surveys'],
  aka: ['street interview', 'vox pop', 'man on the street', 'asking strangers'],
  voiceStyle: 'friend',
  captionAt: { y: 1370, size: 0.86 },
  words: (T) => ({
    font: 'RubikBold',
    y: 1390,
    w: 920,
    lines: 2,
    h: 220,
    max: 104,
    color: '#fff',
    hot: TAG[T.s.i % 4],
    reveal: true,
    outline: '#121212',
    outlineWidth: 20,
  }),
  edit({ s, x, K, clip, fade, words, n, beat }) {
    const t = s.time,
      px = Math.sin(t * 1.3) * 12 + Math.sin(t * 2.9) * 5,
      py = Math.cos(t * 1.7) * 9 + Math.sin(t * 3.7) * 4;
    clip(0, 0, s.W, s.H, { zoom: [1.08, 1.32][(n + s.i) % 2] * beat([1.02, 1]), px, py, turn: Math.sin(t * 0.9) * 0.008 });
    fade(0.3, 0.55);
    const q = s.i === 0;
    words(
      { x: 130, y: 250, w: 820, h: q ? 330 : 520 },
      {
        font: 'RubikBold',
        ink: '#121212',
        hot: '#d2232a',
        enter: 'pop',
        max: 116,
        itemMax: 72,
        minorMax: 60,
        numberMax: 240,
        gap: 16,
        wobble: 0.006,
        paper: (g, b, r) => (
          (g.fillStyle = b.kind === 'big' ? '#fff' : TAG[s.i % 4]),
          g.beginPath(),
          g.roundRect(-r.w / 2 - 36, -r.h / 2 - 2, r.w + 72, r.h + 4, 28),
          g.fill()
        ),
      },
    );
    // the tag: "hello" stickers without the hello
    if (s.i && s.handle && s.t < 2.2) {
      const k = [1.2, 0.95, 1][Math.min(2, Math.floor(s.t * 30))];
      x.save();
      x.translate(300, 1190);
      x.rotate(-0.05);
      x.scale(k, k);
      x.fillStyle = TAG[s.i % 4];
      x.beginPath();
      x.roundRect(-210, -62, 420, 124, 18);
      x.fill();
      x.fillStyle = '#fff';
      x.fillRect(-194, -26, 388, 72);
      const f = K.fit(s.handle, { font: 'GochiHand', w: 360, h: 66, max: 62, maxLines: 1 });
      K.drawText(x, f, -180, -24, { align: 'center', w: 360, color: '#121212' });
      x.restore();
    }
  },
});
