// Circles, bars and quarter-rounds on a grid. They jump to a new arrangement on every phrase, like blocks being moved.
import { world } from './_world.js';
const C = ['#e63b2e', '#f4b41a', '#1f5fa8', '#111827', '#f3ead8'];
export default world({
  name: 'block-shapes',
  title: 'Moving shapes',
  about: 'Bold circles, bars and quarter-rounds that jump to a new arrangement on every phrase. Graphic and rhythmic.',
  goodFor: ['design', 'music', 'business', 'education', 'tips', 'brands'],
  aka: ['geometric', 'shapes', 'bauhaus', 'abstract shapes'],
  voiceStyle: 'friend',
  music: 'garage',
  sounds: { scene: 'click', number: 'thud', item: 'click', total: 'thud', yes: 'click' },
  back(q, { W, H }) {
    q.fillStyle = '#f3ead8';
    q.fillRect(0, 0, W, H);
  },
  live({ x, s, n, p, K, beat }) {
    const Z = 216,
      set = (k) => {
        const r = K.rng(`b${s.i}/${k}`);
        return Array.from({ length: 15 }, (_, i) => ({
          c: Math.floor(r() * 4),
          kind: Math.floor(r() * 5),
          turn: Math.floor(r() * 4),
          up: i,
        }));
      },
      now = set(n),
      was = n ? set(n - 1) : now,
      t = beat([0.25, 0.7, 1.04, 1], p);
    now.forEach((b, i) => {
      const a = (i % 5) * Z,
        y = 1060 + Math.floor(i / 5) * Z,
        w = was[i],
        turn = (w.turn + (b.turn - w.turn) * t) * (Math.PI / 2);
      x.fillStyle = (i + Math.floor(i / 5)) % 2 ? '#e7dabf' : '#f3ead8';
      x.fillRect(a, y, Z, Z);
      x.save();
      x.translate(a + Z / 2, y + Z / 2);
      x.rotate(turn);
      x.fillStyle = C[b.c];
      x.beginPath();
      const h = Z / 2;
      if (b.kind === 0) x.arc(0, 0, h * 0.94, 0, 7);
      else if (b.kind === 1) (x.moveTo(-h, h), x.arc(-h, h, Z, -Math.PI / 2, 0), x.closePath());
      else if (b.kind === 2) for (const d of [-0.72, -0.1, 0.52]) x.rect(-h, h * d, Z, h * 0.34);
      else if (b.kind === 3) (x.moveTo(-h, -h), x.lineTo(h, -h), x.lineTo(-h, h));
      else (x.arc(-h, 0, h, -Math.PI / 2, Math.PI / 2), x.moveTo(0, h), x.arc(0, 0, h, Math.PI / 2, -Math.PI / 2, true));
      x.fill();
      x.restore();
    });
  },
  box: { x: 80, y: 250, w: 920, h: 640 },
  skin: ({ s }) => ({
    font: 'Archivo',
    ink: '#111827',
    hot: ['#e63b2e', '#1f5fa8'][s.i % 2],
    align: 'left',
    enter: 'cut',
    max: 170,
    itemMax: 92,
    numberMax: 260,
  }),
  words: {
    font: 'Archivo',
    y: 975,
    w: 960,
    lines: 1,
    h: 90,
    max: 72,
    color: '#f3ead8',
    hot: '#f4b41a',
    back: (x, w, h) => ((x.fillStyle = '#111827'), x.fillRect(-540, -h / 2 - 24, 1080, h + 48)),
  },
});
