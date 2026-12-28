// A school lab bench. The tubes fill and fizz as the reel goes on, and the last one changes colour.
import { world } from './_world.js';
const C = ['#ff5d73', '#ffb02e', '#3ddc97', '#37b6ff', '#a96bff'];
export default world({
  name: 'test-tubes',
  title: 'Lab bench',
  about:
    'Coloured test tubes that fill up and fizz as the reel goes on, under a clean notice board. For science and experiments.',
  goodFor: ['science', 'experiments', 'education', 'facts', 'kids', 'skincare'],
  aka: ['lab', 'laboratory', 'science', 'test tubes', 'chemistry'],
  voiceStyle: 'teacher',
  music: 'plucks',
  sounds: { scene: 'pop', number: 'pop', item: 'pop', total: 'bell', yes: 'bell' },
  back(q, { W, H, grad }) {
    q.fillStyle = grad(q, 0, 0, 0, 1500, '#e6f3f5', '#cfe6ea');
    q.fillRect(0, 0, W, H);
    q.fillStyle = 'rgba(30,90,110,.07)';
    for (let a = 0; a < W; a += 90) q.fillRect(a, 0, 3, 1500);
    for (let y = 0; y < 1500; y += 90) q.fillRect(0, y, W, 3);
    q.fillStyle = '#35535e';
    q.fillRect(0, 1690, W, 230);
    q.fillStyle = '#4c6f7b';
    q.fillRect(0, 1690, W, 22);
    q.fillStyle = '#b77d47';
    q.fillRect(70, 1230, 940, 46);
    q.fillRect(70, 1650, 940, 46);
    q.fillStyle = '#93602f';
    q.fillRect(70, 1230, 40, 466);
    q.fillRect(970, 1230, 40, 466);
  },
  live({ x, s, t, go, dot, r }) {
    for (let i = 0; i < 5; i++) {
      const cx = 200 + i * 170,
        full = Math.min(1, Math.max(0.06, go * 5.6 - i + 0.25)),
        top = 1130,
        low = 1630,
        y = low - 30 - (low - top - 110) * full,
        c = s.last && i === 4 ? C[Math.floor(s.t * 3) % 5] : C[i];
      const tube = () => {
        x.beginPath();
        x.moveTo(cx - 52, top);
        x.lineTo(cx - 52, low - 52);
        x.arc(cx, low - 52, 52, Math.PI, 0, true);
        x.lineTo(cx + 52, top);
      };
      x.save();
      tube();
      x.fillStyle = 'rgba(255,255,255,.55)';
      x.fill();
      x.clip();
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(cx - 60, 1700);
      for (let a = -60; a <= 60; a += 10) x.lineTo(cx + a, y + Math.sin(a / 16 + t * 5 + i) * 5);
      x.lineTo(cx + 60, 1700);
      x.fill();
      for (let k = 0; k < 9; k++) {
        const h = low - y,
          py = low - ((t * (70 + r() * 90) + r() * h) % h);
        dot(x, cx - 38 + r() * 76, py, 3 + r() * 8, 'rgba(255,255,255,.6)');
      }
      x.restore();
      tube();
      x.strokeStyle = '#7fa3ad';
      x.lineWidth = 7;
      x.stroke();
      x.fillStyle = '#7fa3ad';
      x.beginPath();
      x.roundRect(cx - 64, top - 14, 128, 22, 11);
      x.fill();
      x.fillStyle = 'rgba(255,255,255,.75)';
      x.fillRect(cx - 38, top + 26, 10, 330);
    }
  },
  box: { x: 90, y: 250, w: 900, h: 720, pad: 64 },
  move: 'fold',
  from: [0.5, 0],
  panel(x, a, { K, s, dot }) {
    K.shadow(x, 'rgba(30,80,100,.3)', 26, 0, 12);
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 30);
    x.fill();
    K.noShadow(x);
    x.fillStyle = C[s.i % 5];
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, 26, [30, 30, 0, 0]);
    x.fill();
    dot(x, a.x + a.w - 50, a.y + 68, 13, C[s.i % 5]);
  },
  skin: ({ s }) => ({
    font: 'RubikBold',
    ink: '#1f3a44',
    hot: ['#e23a52', '#c97a00', '#14955f', '#1480c4', '#7a3fd6'][s.i % 5],
    enter: 'pop',
    align: 'left',
    max: 150,
    itemMax: 84,
    numberMax: 240,
  }),
  words: { font: 'RubikBold', y: 1805, w: 960, lines: 1, h: 100, max: 80, color: '#fff', hot: '#ffd257' },
});
