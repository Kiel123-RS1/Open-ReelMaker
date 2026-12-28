// One person, well framed. The picture jumps in on new sentences, a thin bar shows how much is left, words sit in neat boxes.
import { clip, bars } from './_clip.js';
const HOT = '#2f6bff';
export default clip({
  name: 'talking-head',
  title: 'Clean talking head',
  about:
    'For someone talking to camera: tidy punch-ins on new sentences, boxed captions and a progress bar. Clear and trustworthy.',
  goodFor: ['talking head', 'education', 'business', 'coaching', 'health', 'news'],
  aka: ['talking head', 'clean cut', 'explainer video', 'educational'],
  voiceStyle: 'podcast',
  captionAt: { y: 1380, size: 0.72 },
  sounds: { scene: 'none', number: 'pop', item: 'pop', total: 'pop', yes: 'pop' },
  words: {
    font: 'Inter',
    y: 1390,
    w: 860,
    h: 92,
    max: 72,
    bold: 0.035,
    color: '#14161c',
    hot: HOT,
    back: (x, w, h) => (
      (x.fillStyle = 'rgba(255,255,255,.96)'),
      x.beginPath(),
      x.roundRect(-w / 2 - 34, -h / 2 - 22, w + 68, h + 44, 24),
      x.fill()
    ),
  },
  edit({ s, x, clip, fade, words, n, beat }) {
    const z = [1.02, 1.22][(n + s.i) % 2] * beat([0.985, 1]);
    clip(0, 0, s.W, s.H, { zoom: z, py: z > 1.1 ? 60 : 0 });
    fade(0.3, 0.45);
    x.fillStyle = 'rgba(255,255,255,.28)';
    x.fillRect(80, 150, 920, 8);
    x.fillStyle = '#fff';
    x.fillRect(80, 150, 920 * Math.min(1, s.time / (s.scenes.at(-1).end || 1)), 8);
    const key = s.blocks.filter((b) => ['number', 'item', 'row', 'total', 'title', 'no', 'yes'].includes(b.kind)).length,
      hook = s.i === 0;
    if (hook || key)
      words(
        { x: 120, y: 240, w: 840, h: hook ? 330 : Math.min(640, 190 + key * 120) },
        {
          font: 'Inter',
          bold: 0.04,
          numberFont: 'Archivo',
          ink: '#14161c',
          hot: HOT,
          align: 'left',
          enter: 'pop',
          max: 104,
          itemMax: 64,
          minorMax: 52,
          numberMax: 230,
          gap: 16,
          bullet: (q, i, cx, cy, r) => (
            (q.fillStyle = HOT),
            q.beginPath(),
            q.arc(cx, cy, r * 0.8, 0, 7),
            q.fill(),
            (q.fillStyle = '#fff'),
            (q.font = `${r}px "Archivo"`),
            (q.textAlign = 'center'),
            q.fillText(i, cx, cy + r * 0.36),
            (q.textAlign = 'left')
          ),
          ...bars('rgba(255,255,255,.96)', { pad: 26, round: 22 }),
        },
        (b) => hook || b.kind !== 'big',
      );
  },
});
