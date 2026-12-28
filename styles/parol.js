// Star lanterns on a December night. The bulbs chase round each star, and a new one lights in every scene.
import { world } from './_world.js';
const C = [
  ['#ff5a4e', '#ffd36b'],
  ['#4fd18b', '#fff2a8'],
  ['#ff8ed0', '#ffd6f0'],
  ['#5ab7ff', '#d3f0ff'],
  ['#ffb23e', '#fff0b8'],
];
const parol = (x, z, [a, b], on, T) => {
  for (const d of [-0.34, 0.34]) {
    x.save();
    x.rotate(d * 0.35);
    x.fillStyle = on ? b : 'rgba(255,255,255,.16)';
    for (let i = 0; i < 7; i++)
      x.fillRect(-2 * z * 0.02 + (i - 3) * z * 0.035 + d * z * 1.1, z * 0.72, z * 0.022, z * (0.72 - Math.abs(i - 3) * 0.05));
    x.restore();
  }
  if (on)
    T.glow(
      x,
      0,
      0,
      z * 1.8,
      a
        .match(/\w\w/g)
        .map((h) => parseInt(h, 16))
        .join(','),
      0.45,
    );
  T.star(x, 0, 0, z, z * 0.42, 5, on ? a : '#3a3550');
  for (let i = 0; i < 10; i++) {
    const p = -Math.PI / 2 + (i * Math.PI) / 5,
      R = i % 2 ? z * 0.42 : z;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(Math.cos(p) * R, Math.sin(p) * R);
    x.lineTo(Math.cos(p + Math.PI / 5) * (i % 2 ? z : z * 0.42), Math.sin(p + Math.PI / 5) * (i % 2 ? z : z * 0.42));
    x.fillStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.22)';
    x.fill();
  }
  x.strokeStyle = on ? b : '#57506f';
  x.lineWidth = z * 0.05;
  x.beginPath();
  x.arc(0, 0, z * 1.04, 0, 7);
  x.stroke();
  const n = 20,
    k = Math.floor(T.t * 8);
  for (let i = 0; i < n; i++)
    T.dot(
      x,
      Math.cos((i / n) * 6.283) * z * 1.04,
      Math.sin((i / n) * 6.283) * z * 1.04,
      z * 0.055,
      on && (i + k) % 3 ? b : '#6b6484',
    );
};
export default world({
  name: 'parol',
  title: 'Star lanterns',
  about:
    'Christmas star lanterns on a dark night, with bulbs that chase round. A new one lights up in every scene. Festive and warm.',
  goodFor: ['christmas', 'holidays', 'family', 'gifts', 'filipino life', 'gratitude'],
  aka: ['parol', 'christmas', 'pasko', 'lanterns', 'star lantern', 'holiday'],
  voiceStyle: 'storyteller',
  music: 'toybox',
  sounds: { scene: 'bell', number: 'bell', item: 'bell', total: 'bell', yes: 'bell' },
  back(q, { W, H, grad, r, dot }) {
    q.fillStyle = grad(q, 0, 0, 0, H, '#0b0a26', '#1c1748', '#3a2160');
    q.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) dot(q, r() * W, r() * 1300, 1 + r() * 2, `rgba(255,255,255,${r() * 0.7})`);
    q.fillStyle = '#0c0920';
    for (let i = 0; i < 8; i++) {
      const a = i * 140 - 20,
        h = 90 + r() * 130;
      q.fillRect(a, 1730 - h, 138, 400);
      q.beginPath();
      q.moveTo(a - 16, 1732 - h);
      q.lineTo(a + 69, 1660 - h);
      q.lineTo(a + 154, 1732 - h);
      q.fill();
    }
    for (let i = 0; i < 14; i++)
      ((q.fillStyle = r() > 0.4 ? '#ffc46b' : '#5b4a6e'), q.fillRect(30 + i * 76, 1690 + (i % 3) * 40, 30, 36));
  },
  live(T) {
    const { x, s, t, line } = T;
    line(
      x,
      Array.from({ length: 23 }, (_, i) => [i * 50 - 10, 1040 + Math.sin((i / 22) * Math.PI) * 60]),
      '#4a4468',
      5,
    );
    for (const [i, a] of [130, 335, 540, 745, 950].entries()) {
      const drop = 40 + (i % 2) * 90,
        y = 1040 + Math.sin(((a + 10) / 1100) * Math.PI) * 60,
        first = s.i === 0;
      x.save();
      x.translate(a, y);
      x.rotate(Math.sin(t * 1.3 + i * 1.7) * 0.05);
      line(
        x,
        [
          [0, 0],
          [0, drop],
        ],
        '#4a4468',
        5,
      );
      x.translate(0, drop + 100);
      parol(x, i === 2 ? 96 : 84, C[i], i <= s.i % 5 || s.i >= 5 || (first && i === 0), T);
      x.restore();
    }
  },
  box: { x: 100, y: 260, w: 880, h: 680 },
  skin: ({ s }) => ({
    font: 'LilitaOne',
    ink: '#fff6e0',
    hot: C[s.i % 5][0],
    enter: 'pop',
    max: 170,
    itemMax: 92,
    numberMax: 260,
    paper: (x) => ((x.shadowColor = 'rgba(8,6,30,.9)'), (x.shadowBlur = 24)),
  }),
  words: { font: 'LilitaOne', y: 1560, w: 940, max: 88, color: '#fff6e0', hot: '#ffd36b', outline: '#0b0a26', outlineWidth: 22 },
});
