// A fortune card in gold on midnight blue. The sun's rays turn, the moon changes, and each scene is another card.
import { world } from './_world.js';
const G = '#e3bb6a';
export default world({
  name: 'moon-card',
  title: 'Moon and sun card',
  about:
    'A fortune card in gold line on midnight blue, with turning sunrays and a changing moon. Mystical, for signs and big questions.',
  goodFor: ['zodiac', 'spirituality', 'self care', 'predictions', 'storytelling', 'fashion'],
  aka: ['celestial', 'tarot', 'fortune', 'moon and sun', 'mystic', 'astrology'],
  voiceStyle: 'secret',
  music: 'lantern',
  sounds: { scene: 'page', number: 'bell', item: 'tick', total: 'bell', yes: 'bell' },
  back(q, { W, H, r, star }) {
    q.fillStyle = '#1a1030';
    q.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) star(q, r() * W, r() * H, 3 + r() * 9, 1.5, 4, `rgba(227,187,106,${0.2 + r() * 0.6})`);
  },
  box: { x: 100, y: 200, w: 880, h: 1230, pad: 120, top: 480, low: 130 },
  move: 'flip',
  panel(x, a, { K, s, t, line, dot, star, text }) {
    K.shadow(x, 'rgba(0,0,0,.6)', 40, 0, 20);
    x.fillStyle = '#141f45';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 46);
    x.fill();
    K.noShadow(x);
    x.strokeStyle = G;
    for (const [d, w] of [
      [22, 6],
      [40, 2.5],
    ])
      ((x.lineWidth = w), x.beginPath(), x.roundRect(a.x + d, a.y + d, a.w - d * 2, a.h - d * 2, 34), x.stroke());
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      star(x, a.x + 76 + i * (a.w - 152), a.y + 76 + j * (a.h - 152), 26, 7, 8, G);
    const cx = 540,
      cy = a.y + 262;
    // rays: long and short, turning like a clock
    for (let i = 0; i < 24; i++) {
      const u = (i / 24) * 6.2832 + t * 0.12,
        R = i % 2 ? 158 : 196;
      x.fillStyle = i % 2 ? 'rgba(227,187,106,.55)' : G;
      x.beginPath();
      x.moveTo(cx + Math.cos(u - 0.07) * 118, cy + Math.sin(u - 0.07) * 118);
      x.lineTo(cx + Math.cos(u) * R, cy + Math.sin(u) * R);
      x.lineTo(cx + Math.cos(u + 0.07) * 118, cy + Math.sin(u + 0.07) * 118);
      x.fill();
    }
    dot(x, cx, cy, 104, G);
    x.save();
    x.beginPath();
    x.arc(cx, cy, 92, 0, 7);
    x.clip();
    dot(x, cx, cy, 92, '#f7e6b8');
    dot(x, cx + 60 + ((s.i * 37) % 110) - 20, cy - 6, 92, '#141f45');
    x.restore();
    // a sleeping face on the crescent
    x.strokeStyle = '#141f45';
    x.lineWidth = 5;
    x.lineCap = 'round';
    x.beginPath();
    x.arc(cx - 52, cy - 14, 13, 0.3, 2.8);
    x.moveTo(cx - 58, cy + 38);
    x.arc(cx - 48, cy + 30, 13, 2.4, 0.6, true);
    x.stroke();
    text(
      ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][s.i % 10],
      cx,
      a.y + a.h - 66,
      '46px "Yeseva"',
      G,
      'center',
    );
    line(
      x,
      [
        [a.x + 130, a.y + a.h - 80],
        [cx - 70, a.y + a.h - 80],
      ],
      G,
      3,
    );
    line(
      x,
      [
        [cx + 70, a.y + a.h - 80],
        [a.x + a.w - 130, a.y + a.h - 80],
      ],
      G,
      3,
    );
  },
  skin: { font: 'Yeseva', ink: '#f9efd2', hot: '#ffcf70', enter: 'write', perBeat: 0.35, max: 124, itemMax: 70, numberMax: 190 },
  words: { font: 'Yeseva', y: 1590, w: 940, max: 82, color: '#f9efd2', hot: '#ffcf70' },
});
