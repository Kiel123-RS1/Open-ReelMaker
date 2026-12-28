// Sheets of paper with holes cut in them, stacked so you look down into them. The layers slide apart a little as it goes.
import { world } from './_world.js';
const SETS = [
  ['#0f3d4c', '#17617a', '#2a8fa3', '#6fc1c0', '#bfe6d8', '#fdf6e3'],
  ['#4a1530', '#7d2142', '#b93a4e', '#e36a55', '#f5a66b', '#fdeccf'],
  ['#1d2b53', '#36468a', '#6163b8', '#9a86d6', '#cdb4ea', '#f8eefb'],
  ['#1f3b26', '#33613a', '#5b8f4b', '#94b95f', '#cfdc93', '#fbf8e0'],
];
export default world({
  name: 'paper-layers',
  title: 'Layered paper',
  about:
    'Looking down through stacked sheets of coloured paper with curved holes, real shadows between them. Calm, rich and tactile.',
  goodFor: ['wellness', 'science', 'nature', 'travel', 'reflections', 'explainers'],
  aka: ['layered paper', 'contour', 'paper layers', 'topographic', 'topography'],
  voiceStyle: 'calm',
  music: 'lantern',
  sounds: { scene: 'paper', number: 'paper', item: 'paper', total: 'paper', yes: 'paper' },
  live({ x, s, K, t, W, H }) {
    const C = SETS[s.i % 4];
    x.fillStyle = C[5];
    x.fillRect(0, 0, W, H);
    for (let k = 4; k >= 0; k--) {
      const sheet = s.keep(`lay${s.i % 4}/${k}`, () => {
        const c = K.make(W + 80, H + 80),
          q = c.getContext('2d'),
          r = K.rng(`l${s.i % 4}`),
          a = r() * 6,
          b = r() * 6;
        K.shadow(q, 'rgba(0,0,0,.5)', 30, 6, 14);
        q.fillStyle = C[k];
        q.beginPath();
        q.rect(-200, -200, W + 480, H + 480);
        for (let i = 0; i <= 90; i++) {
          const u = (i / 90) * 6.2832,
            d = 1 + 0.07 * Math.sin(u * 3 + a + k * 0.35) + 0.045 * Math.sin(u * 5 + b - k * 0.5) + 0.02 * Math.sin(u * 9 + k),
            rx = (356 + (4 - k) * 40) * d,
            ry = (470 + (4 - k) * 72) * d;
          const px = 580 + Math.cos(u) * rx,
            py = 840 + Math.sin(u) * ry;
          i ? q.lineTo(px, py) : q.moveTo(px, py);
        }
        q.fill('evenodd');
        K.noShadow(q);
        q.globalCompositeOperation = 'source-atop';
        q.drawImage(K.noise(W + 80, H + 80, 'pl' + k, { alpha: 22, scale: 2 }), 0, 0);
        return c;
      });
      const d = (4 - k) * 3.2;
      x.drawImage(sheet, -40 + Math.sin(t * 0.5) * d, -40 + Math.cos(t * 0.4) * d);
    }
  },
  box: { x: 235, y: 480, w: 610, h: 700 },
  skin: ({ s }) => ({
    font: 'Yeseva',
    ink: SETS[s.i % 4][0],
    hot: SETS[s.i % 4][2 - (s.i % 4 === 3 ? 1 : 0)],
    enter: 'cut',
    max: 128,
    itemMax: 72,
    numberMax: 180,
  }),
  words: ({ s }) => ({ font: 'Yeseva', y: 1700, w: 940, max: 82, color: '#fff', hot: SETS[s.i % 4][4], glow: 'rgba(0,0,0,.6)' }),
});
