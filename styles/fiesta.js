// Town fiesta: rows of little flags across a bright sky, paper lanterns, and confetti on the big lines.
import { world } from './_world.js';
const C = ['#ef3e36', '#ffc93c', '#1fa2a6', '#f56fa1', '#6cbe45', '#3f6fd8'];
export default world({
  name: 'fiesta',
  title: 'Fiesta',
  about: 'Rows of flags in a bright sky, paper lanterns and confetti on the big moments. For celebrations and good news.',
  goodFor: ['celebrations', 'food', 'events', 'filipino life', 'good news', 'promos'],
  aka: ['fiesta', 'banderitas', 'party', 'festival', 'celebration'],
  voiceStyle: 'cheerful',
  music: 'bounce',
  sounds: { scene: 'pop', number: 'bell', item: 'pop', total: 'bell', yes: 'bell' },
  back(q, { W, H, grad }) {
    q.fillStyle = grad(q, 0, 0, 0, H, '#2d9fe3', '#8fd6f5', '#fdf0c6');
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#fff';
    for (const [a, y, z] of [
      [210, 1130, 1],
      [830, 1010, 0.8],
      [560, 1260, 1.2],
    ])
      (q.beginPath(),
        q.ellipse(a, y, 130 * z, 40 * z, 0, 0, 7),
        q.ellipse(a - 50 * z, y - 30 * z, 56 * z, 46 * z, 0, 0, 7),
        q.ellipse(a + 36 * z, y - 42 * z, 70 * z, 58 * z, 0, 0, 7),
        q.fill());
    q.fillStyle = '#d9803a';
    q.beginPath();
    q.moveTo(0, 1920);
    q.lineTo(0, 1640);
    for (const [a, y] of [
      [120, 1560],
      [240, 1640],
      [240, 1600],
      [420, 1600],
      [420, 1540],
      [500, 1440],
      [580, 1540],
      [580, 1620],
      [760, 1620],
      [760, 1580],
      [900, 1500],
      [1080, 1580],
      [1080, 1920],
    ])
      q.lineTo(a, y);
    q.fill();
    q.fillStyle = '#a4552a';
    for (let i = 0; i < 9; i++) q.fillRect(46 + i * 118, 1700, 46, 84);
  },
  live({ x, t, line, s, r }) {
    for (let k = 0; k < 6; k++) {
      const y0 = 60 + k * 190 - (k % 2) * 40,
        sag = 90,
        m = 15,
        at = (i) => {
          const u = i / m;
          return [u * 1160 - 40, y0 + sag * 4 * u * (1 - u) + (k % 2 ? u * 50 : (1 - u) * 50)];
        };
      line(
        x,
        Array.from({ length: m + 1 }, (_, i) => at(i)),
        'rgba(60,50,60,.55)',
        3,
      );
      for (let i = 0; i < m; i++) {
        const [a, y] = at(i + 0.5);
        x.save();
        x.translate(a, y);
        x.rotate(Math.sin(t * 4 + i * 0.7 + k) * 0.13);
        x.fillStyle = C[(i + k * 2) % 6];
        x.beginPath();
        if (k % 2) (x.moveTo(-28, 0), x.lineTo(28, 0), x.lineTo(28, 74), x.lineTo(0, 52), x.lineTo(-28, 74));
        else (x.moveTo(-30, 0), x.lineTo(30, 0), x.lineTo(0, 76));
        x.fill();
        x.restore();
      }
    }
    // confetti falls for a second and a half after a scene starts
    if (s.t < 1.7)
      for (let i = 0; i < 90; i++) {
        const a = r() * 1080,
          v = 700 + r() * 900,
          y = -80 - r() * 500 + s.t * v,
          w = 14 + r() * 16;
        if (y > 1950) continue;
        x.save();
        x.translate(a + Math.sin(s.t * 6 + i) * 24, y);
        x.rotate(s.t * (4 + (i % 7)) + i);
        x.fillStyle = C[i % 6];
        x.fillRect(-w / 2, (-w / 4) * Math.cos(s.t * 9 + i), w, (w / 2) * Math.abs(Math.cos(s.t * 9 + i)) + 2);
        x.restore();
      }
  },
  box: { x: 90, y: 290, w: 900, h: 760, pad: 70 },
  move: 'zoom',
  panel(x, a, { K, s }) {
    K.shadow(x, 'rgba(20,50,90,.4)', 26, 0, 12);
    x.fillStyle = '#fffdf5';
    x.beginPath();
    // a scalloped card
    const n = 9,
      m = 8,
      w = a.w / n,
      h = a.h / m;
    x.moveTo(a.x, a.y);
    for (let i = 0; i < n; i++) x.arc(a.x + (i + 0.5) * w, a.y, w / 2, Math.PI, 0);
    for (let i = 0; i < m; i++) x.arc(a.x + a.w, a.y + (i + 0.5) * h, h / 2, -Math.PI / 2, Math.PI / 2);
    for (let i = n - 1; i >= 0; i--) x.arc(a.x + (i + 0.5) * w, a.y + a.h, w / 2, 0, Math.PI);
    for (let i = m - 1; i >= 0; i--) x.arc(a.x, a.y + (i + 0.5) * h, h / 2, Math.PI / 2, -Math.PI / 2);
    x.fill();
    K.noShadow(x);
    x.strokeStyle = C[s.i % 6];
    x.lineWidth = 10;
    x.setLineDash([26, 18]);
    x.strokeRect(a.x + 22, a.y + 22, a.w - 44, a.h - 44);
    x.setLineDash([]);
  },
  skin: ({ s }) => ({
    font: 'Chewy',
    ink: '#2c2a55',
    hot: ['#ef3e36', '#d08a00', '#178a8e', '#e0457f', '#4e9a2c', '#3f6fd8'][s.i % 6],
    enter: 'pop',
    max: 160,
    itemMax: 88,
    numberMax: 240,
  }),
  words: { font: 'Chewy', y: 1410, w: 960, max: 96, color: '#fff', hot: '#ffc93c', outline: '#2c2a55', outlineWidth: 24 },
});
