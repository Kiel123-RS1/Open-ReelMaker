// Title cards from a silent comedy: white on black, a hand-drawn border, a flicker, and an iris that opens and shuts.
import { world } from './_world.js';
export default world({
  name: 'silent-film',
  title: 'Silent film cards',
  about: 'Black title cards with a white border, a flicker and an iris opening on each one, like a silent comedy.',
  goodFor: ['comedy', 'history', 'storytelling', 'quotes', 'relationships', 'drama'],
  aka: ['silent film', 'silent movie', 'title card', 'black and white film'],
  voiceStyle: 'storyteller',
  music: 'bounce',
  step: 15,
  sounds: { scene: 'click', number: 'click', item: 'click', total: 'click', yes: 'click' },
  back(q, { W, H, line, star }) {
    q.fillStyle = '#121110';
    q.fillRect(0, 0, W, H);
    q.lineJoin = 'round';
    const C = '#e9e4d8';
    for (const [d, w] of [
      [0, 9],
      [26, 3],
    ])
      ((q.strokeStyle = C), (q.lineWidth = w), q.strokeRect(90 + d, 230 + d, 900 - d * 2, 1130 - d * 2));
    for (const [cx, cy, a, b] of [
      [90, 230, 1, 1],
      [990, 230, -1, 1],
      [90, 1360, 1, -1],
      [990, 1360, -1, -1],
    ]) {
      q.save();
      q.translate(cx, cy);
      q.scale(a, b);
      q.fillStyle = '#121110';
      q.fillRect(-12, -12, 130, 130);
      q.strokeStyle = C;
      q.lineWidth = 7;
      for (const r of [40, 74, 110]) (q.beginPath(), q.arc(118, 118, r, Math.PI, Math.PI * 1.5), q.stroke());
      star(q, 100, 100, 26, 10, 4, C);
      q.restore();
    }
    line(
      q,
      [
        [330, 1240],
        [750, 1240],
      ],
      C,
      4,
    );
    star(q, 540, 1240, 26, 10, 4, C);
  },
  box: { x: 170, y: 330, w: 740, h: 840 },
  skin: { font: 'Gloock', ink: '#f2ede1', hot: '#f2ede1', enter: 'cut', max: 140, itemMax: 76, numberMax: 210 },
  over({ x, s, t, K, r }) {
    const n = Math.floor(t * 15),
      q = K.rng('sf' + n),
      k = [0.03, 0.2, 0.5, 0.82, 1.2][Math.min(4, Math.floor(s.t * 15))];
    if (s.i && k < 1.2) {
      x.fillStyle = '#050505';
      x.beginPath();
      x.rect(0, 0, 1080, 1920);
      x.arc(540, 800, 1150 * k, 0, 7, true);
      x.fill();
    }
    x.globalCompositeOperation = 'saturation'; // no colour, in pictures either
    x.fillStyle = '#808080';
    x.fillRect(150, 300, 780, 900);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = `rgba(255,255,255,${q() * 0.07})`;
    x.fillRect(0, 0, 1080, 1920);
    x.strokeStyle = 'rgba(255,255,255,.22)';
    x.lineWidth = 2;
    const g = K.rng('sl' + Math.floor(n / 5));
    for (let i = 0; i < 3; i++) {
      const a = g() * 1080;
      x.beginPath();
      x.moveTo(a, 0);
      x.lineTo(a + 14, 1920);
      x.stroke();
    }
    for (let i = 0; i < 10; i++)
      ((x.fillStyle = q() > 0.5 ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.8)'),
        x.fillRect(q() * 1080, q() * 1920, 2 + q() * 7, 2 + q() * 5));
  },
  words: { font: 'Gloock', y: 1500, color: '#cfc9bb', hot: '#ffffff', max: 70 },
});
