// A nineties desktop of its own making: grey windows, a teal background and one window too many.
import { world } from './_world.js';
const bevel = (x, a, y, w, h, up = true) => {
  x.fillStyle = '#c3c3c3';
  x.fillRect(a, y, w, h);
  for (const [c, p] of [
    [
      up ? '#fff' : '#6e6e6e',
      [
        [a, y + h],
        [a, y],
        [a + w, y],
      ],
    ],
    [
      up ? '#4a4a4a' : '#fff',
      [
        [a + w, y],
        [a + w, y + h],
        [a, y + h],
      ],
    ],
  ]) {
    x.strokeStyle = c;
    x.lineWidth = 6;
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
    x.stroke();
  }
};
const win = (x, a, title, text, on = true) => {
  bevel(x, a.x, a.y, a.w, a.h);
  x.fillStyle = on ? '#1b2f8f' : '#7d7d7d';
  x.fillRect(a.x + 9, a.y + 9, a.w - 18, 64);
  text(title, a.x + 28, a.y + 55, '40px "Rubik"', '#fff');
  bevel(x, a.x + a.w - 68, a.y + 17, 48, 48);
  text('×', a.x + a.w - 44, a.y + 56, '46px "RubikBold"', '#111', 'center');
};
export default world({
  name: 'old-desktop',
  title: 'Nineties computer',
  about:
    'A made-up nineties desktop: grey windows pile up, a loading bar fills, and the pointer clicks along. Nostalgic and funny.',
  goodFor: ['tech', 'nostalgia', 'comedy', 'productivity', 'work', 'coding'],
  aka: ['old computer', 'old desktop', '90s computer', 'retro windows', 'y2k'],
  voiceStyle: 'deadpan',
  music: 'chip',
  sounds: { scene: 'click', number: 'beep', item: 'click', total: 'beep', yes: 'click', no: 'buzzer' },
  back(q, { W, H, text, K }) {
    q.fillStyle = '#0f7f7f';
    q.fillRect(0, 0, W, H);
    for (const [i, [e, n]] of [
      ['🗑️', 'Bin'],
      ['📁', 'Ideas'],
      ['💾', 'Backup'],
      ['🖨️', 'Printer'],
    ].entries()) {
      q.fillStyle = '#fff';
      q.fillRect(84 + i * 240, 1379, 132, 132);
      q.drawImage(K.dither(K.pictogram(e, 120), { cell: 4 }), 90 + i * 240, 1385);
      text(n, 150 + i * 240, 1555, '32px "Rubik"', '#fff', 'center', q);
    }
  },
  live({ x, s, text }) {
    for (let i = Math.max(0, s.i - 3); i < s.i; i++) {
      const d = (s.i - i) * 34;
      win(x, { x: 80 + d, y: 250 + d, w: 880, h: 760 }, `Window ${i + 1}`, text, false);
    }
  },
  box: { x: 80, y: 250, w: 880, h: 760, pad: 64, top: 110, low: 70 },
  move: 'cut',
  panel(x, a, { s, text }) {
    const k = s.i ? Math.min(1, (Math.floor(s.t * 30) + 1) / 4) : 1; // it opens in four jerks
    if (k < 1) (x.translate(a.x, a.y), x.scale(k, k), x.translate(-a.x, -a.y));
    win(x, a, (s.reel.title ?? 'Untitled').slice(0, 26), text);
    bevel(x, a.x + 26, a.y + 92, a.w - 52, a.h - 124, false);
    x.fillStyle = '#fff';
    x.fillRect(a.x + 30, a.y + 96, a.w - 60, a.h - 132);
  },
  skin: {
    font: 'RubikBold',
    ink: '#111',
    hot: '#1b2f8f',
    enter: 'type',
    perBeat: 3,
    max: 140,
    itemMax: 78,
    numberMax: 230,
    align: 'left',
  },
  over({ x, s, text, go, t }) {
    // the loading bar is how far through the reel we are
    bevel(x, 80, 1660, 920, 96);
    bevel(x, 104, 1684, 872, 48, false);
    x.fillStyle = '#1b2f8f';
    for (let i = 0; i < Math.floor(go * 28 + 1); i++) x.fillRect(112 + i * 30.6, 1692, 24, 32);
    const spots = [
        [890, 940],
        [860, 620],
        [905, 300],
        [800, 1040],
      ],
      b = spots[s.i % 4],
      a = spots[(s.i + 3) % 4],
      k = Math.min(1, Math.floor(s.t * 12) / 8),
      px = a[0] + (b[0] - a[0]) * k,
      py = a[1] + (b[1] - a[1]) * k;
    x.beginPath();
    for (const [i, p] of [
      [0, 0],
      [0, 84],
      [20, 66],
      [34, 98],
      [50, 90],
      [36, 60],
      [62, 58],
    ].entries())
      i ? x.lineTo(px + p[0], py + p[1]) : x.moveTo(px, py);
    x.closePath();
    x.fillStyle = '#fff';
    x.strokeStyle = '#000';
    x.lineWidth = 7;
    x.stroke();
    x.fill();
  },
  words: {
    font: 'RubikBold',
    y: 1200,
    w: 900,
    max: 82,
    color: '#fff',
    hot: '#ffe45c',
    back: (x, w, h) => ((x.fillStyle = '#000'), x.fillRect(-w / 2 - 30, -h / 2 - 18, w + 60, h + 36)),
  },
});
