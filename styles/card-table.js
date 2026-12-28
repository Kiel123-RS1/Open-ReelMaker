// Cards dealt on green felt. Every scene is another card, spun in from the dealer's hand.
import { world } from './_world.js';
const FACES = ['A', 'K', 'Q', 'J', '10', '9', '8', '7'];
const pip = (x, k, cx, cy, z) => {
  x.save();
  x.translate(cx, cy);
  x.scale(z / 100, z / 100);
  x.beginPath();
  if (k === 3) (x.moveTo(0, -52), x.lineTo(38, 0), x.lineTo(0, 52), x.lineTo(-38, 0));
  else if (k === 1) (x.moveTo(0, 48), x.bezierCurveTo(-86, -14, -40, -64, 0, -24), x.bezierCurveTo(40, -64, 86, -14, 0, 48));
  else if (k === 0)
    (x.moveTo(0, -52),
      x.bezierCurveTo(86, 12, 34, 52, 6, 20),
      x.lineTo(20, 54),
      x.lineTo(-20, 54),
      x.lineTo(-6, 20),
      x.bezierCurveTo(-34, 52, -86, 12, 0, -52));
  else
    (x.arc(0, -26, 25, 0, 7),
      x.moveTo(-2, 10),
      x.arc(-28, 10, 25, 0, 7),
      x.moveTo(53, 10),
      x.arc(28, 10, 25, 0, 7),
      x.moveTo(-6, 0),
      x.lineTo(6, 0),
      x.lineTo(20, 54),
      x.lineTo(-20, 54));
  x.fill();
  x.restore();
};
export default world({
  name: 'card-table',
  title: 'Card table',
  about: 'Playing cards dealt onto green felt, one for each scene, and the pile builds up. Good for picks, odds and choices.',
  goodFor: ['lists', 'choices', 'strategy', 'games', 'money', 'ranking'],
  aka: ['playing cards', 'cards', 'card game', 'dealer'],
  voiceStyle: 'narrator',
  music: 'garage',
  sounds: { scene: 'slap', number: 'thud', item: 'page', total: 'slap', yes: 'slap' },
  back(q, { W, H, K, glow }) {
    q.fillStyle = '#12583c';
    q.fillRect(0, 0, W, H);
    glow(q, 540, 800, 1000, '70,190,130', 0.4);
    q.drawImage(K.noise(W, H, 'felt', { alpha: 46, scale: 1.4 }), 0, 0);
    q.strokeStyle = 'rgba(230,210,140,.5)';
    q.lineWidth = 7;
    q.beginPath();
    q.arc(540, 2350, 900, 0, 7);
    q.stroke();
  },
  box: { x: 130, y: 240, w: 820, h: 1130, pad: 90, top: 200, low: 210 },
  move: 'deal',
  live({ x, s, K }) {
    // cards from before stay where they landed
    for (let i = Math.max(0, s.i - 3); i < s.i; i++) {
      const r = K.rng('c' + i);
      x.save();
      x.translate(540 + (r() - 0.5) * 80, 805 + (r() - 0.5) * 70);
      x.rotate((r() - 0.5) * 0.34);
      K.shadow(x, 'rgba(0,30,15,.5)', 14, 0, 6);
      x.fillStyle = '#f2ead9';
      x.beginPath();
      x.roundRect(-410, -565, 820, 1130, 48);
      x.fill();
      x.restore();
    }
  },
  panel(x, a, { K, s }) {
    const k = s.i % 4,
      c = k % 2 ? '#c8202c' : '#1c1a1f';
    K.shadow(x, 'rgba(0,30,15,.55)', 30, 0, 14);
    x.fillStyle = '#fffdf6';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 48);
    x.fill();
    K.noShadow(x);
    x.fillStyle = c;
    for (const d of [1, -1]) {
      x.save();
      x.translate(a.x + a.w / 2, a.y + a.h / 2);
      x.rotate(d > 0 ? 0 : Math.PI);
      x.textAlign = 'center';
      x.font = '110px "Yeseva"';
      x.fillText(FACES[s.i % 8], -a.w / 2 + 84, -a.h / 2 + 122);
      pip(x, k, -a.w / 2 + 84, -a.h / 2 + 182, 78);
      x.restore();
    }
    x.textAlign = 'left';
  },
  skin: ({ s }) => ({
    font: 'Yeseva',
    ink: '#1c1a1f',
    hot: s.i % 4 === 3 || s.i % 4 === 1 ? '#c8202c' : '#12583c',
    enter: 'cut',
    max: 146,
    itemMax: 80,
    numberMax: 210,
  }),
  words: { font: 'Yeseva', y: 1530, color: '#f7efd6', hot: '#ffd55c', max: 80 },
});
