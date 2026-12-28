// A game show set: chasing bulbs, a big question panel, and four lit bars that turn green when the answer lands.
import { world } from './_world.js';
export default world({
  name: 'quiz-show',
  title: 'Quiz show',
  about:
    'A game show set with bulbs chasing round the screen, a countdown and a flash when the answer lands. For questions and guesses.',
  goodFor: ['quizzes', 'facts', 'games', 'comedy', 'education', 'myths'],
  aka: ['quiz', 'quiz show', 'game show', 'trivia'],
  voiceStyle: 'hyped',
  music: 'ticks',
  sounds: { scene: 'beep', number: 'bell', item: 'beep', total: 'bell', yes: 'crowd', no: 'buzzer' },
  back(q, { W, H, grad, rays, glow }) {
    q.fillStyle = grad(q, 0, 0, 0, H, '#3a0f73', '#6d1aa8', '#26094d');
    q.fillRect(0, 0, W, H);
    rays(q, 540, 660, 1700, 16, 'rgba(255,255,255,.06)');
    glow(q, 540, 660, 800, '255,120,220', 0.4);
    q.fillStyle = '#1c0738';
    q.beginPath();
    q.ellipse(540, 1880, 900, 210, 0, 0, 7);
    q.fill();
    q.fillStyle = '#ffcf33';
    q.beginPath();
    q.ellipse(540, 1880, 900, 210, 0, 0, 7);
    q.ellipse(540, 1892, 900, 210, 0, 0, 7);
    q.fill('evenodd');
  },
  live({ x, t }) {
    // two searchlights
    for (const d of [-1, 1]) {
      x.save();
      x.translate(540 + d * 470, 40);
      x.rotate(d * (0.35 + Math.sin(t * 1.1 + d) * 0.28));
      const g = x.createLinearGradient(0, 0, 0, 1600);
      g.addColorStop(0, 'rgba(255,240,190,.4)');
      g.addColorStop(1, 'rgba(255,240,190,0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(-14, 0);
      x.lineTo(14, 0);
      x.lineTo(230, 1600);
      x.lineTo(-230, 1600);
      x.fill();
      x.restore();
    }
  },
  box: { x: 80, y: 250, w: 920, h: 790, pad: 90 },
  move: 'zoom',
  panel(x, a, { K, s, t, dot }) {
    const right = s.blocks.some((b) => (b.kind === 'yes' || b.kind === 'number' || b.kind === 'total') && s.t >= b.at),
      hot = right ? '#2fe07a' : '#ffcf33';
    K.shadow(x, 'rgba(20,0,50,.6)', 40, 0, 20);
    x.fillStyle = hot;
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 60);
    x.fill();
    K.noShadow(x);
    x.fillStyle = '#2a0f6b';
    x.beginPath();
    x.roundRect(a.x + 54, a.y + 54, a.w - 108, a.h - 108, 34);
    x.fill();
    const n = 46,
      per = 2 * (a.w - 54 + a.h - 54),
      k = Math.floor(t * 10);
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      const w = a.w - 54,
        h = a.h - 54;
      const [px, py] = d < w ? [d, 0] : (d -= w) < h ? [w, d] : (d -= h) < w ? [w - d, h] : [0, h - (d - w)];
      dot(x, a.x + 27 + px, a.y + 27 + py, 15, (i + k) % 3 ? '#fff8dc' : right ? '#0f8a45' : '#d98a00');
    }
  },
  skin: {
    font: 'RubikBold',
    numberFont: 'Archivo',
    ink: '#fff',
    hot: '#ffcf33',
    enter: 'pop',
    max: 146,
    itemMax: 80,
    numberMax: 220,
  },
  over({ x, s, text }) {
    // the clock: ten bars that go out
    const left = Math.ceil((1 - s.t / s.d) * 10);
    for (let i = 0; i < 10; i++) {
      x.fillStyle = i < left ? (left < 4 ? '#ff4d5e' : '#ffcf33') : 'rgba(255,255,255,.14)';
      x.beginPath();
      x.roundRect(150 + i * 80, 1110, 62, 40, 12);
      x.fill();
    }
    text(s.last ? 'LAST QUESTION' : `QUESTION ${s.i + 1}`, 540, 222, '50px "RubikBold"', '#ffcf33', 'center');
  },
  words: { font: 'RubikBold', y: 1430, w: 940, max: 92, color: '#fff', hot: '#ffcf33', outline: '#26094d', outlineWidth: 24 },
});
