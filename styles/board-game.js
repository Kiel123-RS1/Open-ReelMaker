// A board game path. The counter hops one square for every phrase, and lands on the square being talked about.
import { world } from './_world.js';
const SQ = ['#e8513f', '#f3b52f', '#3aa67a', '#3c7fc4', '#8c5bb0'];
const at = (i) => {
  const row = Math.floor(i / 6),
    k = i % 6;
  return [150 + (row % 2 ? 5 - k : k) * 156, 1700 - row * 150];
};
export default world({
  name: 'board-game',
  title: 'Board game',
  about:
    'A path of coloured squares with a counter that hops along as you talk. Words are on a drawn card. Playful for steps and advice.',
  goodFor: ['how-to', 'steps', 'kids', 'life advice', 'comedy', 'games'],
  aka: ['board game', 'game board', 'dice', 'snakes and ladders'],
  voiceStyle: 'cheerful',
  music: 'toybox',
  sounds: { scene: 'pop', number: 'boing', item: 'pop', total: 'bell', yes: 'bell' },
  back(q, { W, H, text }) {
    q.fillStyle = '#cde9df';
    q.fillRect(0, 0, W, H);
    q.lineJoin = 'round';
    for (let i = 0; i < 24; i++) {
      const [px, py] = at(i);
      q.fillStyle = '#23343b';
      q.fillRect(px - 82, py - 74, 164, 156);
      q.fillStyle = SQ[(i * 3) % 5];
      q.fillRect(px - 74, py - 67, 148, 142);
      q.fillStyle = 'rgba(255,255,255,.25)';
      q.fillRect(px - 74, py - 67, 148, 20);
      text(
        i % 7 === 3 ? '★' : i + 1,
        px,
        py + 26,
        i % 7 === 3 ? '60px "Rubik"' : '54px "LilitaOne"',
        'rgba(255,255,255,.92)',
        'center',
        q,
      );
    }
  },
  live({ x, s, n, p, beat, dot }) {
    const start = s.scenes.slice(0, s.i).reduce((a, q) => a + q.chunks.length, 0) + n,
      last = Math.min(23, start),
      was = Math.max(0, last - 1),
      k = beat([0.15, 0.4, 0.65, 0.88, 1], p),
      [ax, ay] = at(was),
      [bx, by] = at(last);
    const px = ax + (bx - ax) * k,
      py = ay + (by - ay) * k,
      up = beat([50, 86, 76, 34, 0], p) * (last ? 1 : 0);
    x.fillStyle = 'rgba(20,40,50,.35)';
    x.beginPath();
    x.ellipse(px, py + 44, 46 - up * 0.15, 15, 0, 0, 7);
    x.fill();
    x.fillStyle = '#23343b';
    x.beginPath();
    x.moveTo(px - 50, py + 46 - up);
    x.quadraticCurveTo(px - 12, py - 20 - up, px - 16, py - 50 - up);
    x.lineTo(px + 16, py - 50 - up);
    x.quadraticCurveTo(px + 12, py - 20 - up, px + 50, py + 46 - up);
    x.fill();
    dot(x, px, py - 70 - up, 40, '#23343b');
    dot(x, px, py - 70 - up, 32, '#fff');
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(px - 38, py + 38 - up);
    x.quadraticCurveTo(px - 6, py - 20 - up, px - 9, py - 44 - up);
    x.lineTo(px + 9, py - 44 - up);
    x.quadraticCurveTo(px + 6, py - 20 - up, px + 38, py + 38 - up);
    x.fill();
  },
  box: { x: 120, y: 240, w: 840, h: 690, pad: 64 },
  move: 'flip',
  panel(x, a, { K, s }) {
    K.shadow(x, 'rgba(20,50,50,.35)', 26, 0, 12);
    x.fillStyle = '#fffaf0';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 44);
    x.fill();
    K.noShadow(x);
    x.strokeStyle = SQ[s.i % 5];
    x.lineWidth = 16;
    x.beginPath();
    x.roundRect(a.x + 24, a.y + 24, a.w - 48, a.h - 48, 30);
    x.stroke();
  },
  skin: ({ s }) => ({
    font: 'LilitaOne',
    ink: '#23343b',
    hot: SQ[[0, 0, 2, 3, 4][s.i % 5]],
    enter: 'pop',
    max: 150,
    itemMax: 80,
    numberMax: 230,
  }),
  words: {
    font: 'LilitaOne',
    y: 1070,
    lines: 1,
    w: 960,
    h: 100,
    max: 80,
    color: '#fff',
    hot: '#ffd84a',
    outline: '#23343b',
    outlineWidth: 20,
  },
});
