// A corner shop window: shelves behind wire, sachets hanging in strips, and a sign on a torn piece of cardboard.
import { world } from './_world.js';
const PACK = ['#e23d2e', '#f7b500', '#2f7fd1', '#2ba35a', '#e86aa0', '#7b4fb5'];
export default world({
  name: 'sari-sari',
  title: 'Sari-sari store',
  about:
    'A neighbourhood shop window with hanging sachets and shelves of tins. Words are on a cardboard sign. Warm and Filipino.',
  goodFor: ['money', 'small business', 'filipino life', 'food', 'comedy', 'prices'],
  aka: ['sari-sari', 'sari sari store', 'tindahan', 'corner shop', 'store'],
  voiceStyle: 'friend',
  music: 'ukulele',
  sounds: { scene: 'paper', number: 'coin', item: 'coin', total: 'coin', yes: 'coin' },
  back(q, { W, H, r, grad }) {
    q.fillStyle = grad(q, 0, 0, 0, H, '#57351f', '#331d10');
    q.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) {
      const y = 1180 + row * 190;
      q.fillStyle = '#8a5a34';
      q.fillRect(0, y, W, 24);
      q.fillStyle = 'rgba(0,0,0,.35)';
      q.fillRect(0, y + 24, W, 20);
      for (let a = 20; a < W - 40;) {
        const w = 50 + r() * 46,
          h = 80 + r() * 62,
          c = PACK[Math.floor(r() * 6)],
          kind = Math.floor(r() * 3);
        q.fillStyle = c;
        q.beginPath();
        q.roundRect(a, y - h, w, h, kind === 1 ? [22, 22, 6, 6] : 5);
        q.fill();
        q.fillStyle = 'rgba(255,255,255,.85)';
        if (kind === 0) q.fillRect(a, y - h * 0.65, w, h * 0.3);
        else (q.beginPath(), q.ellipse(a + w / 2, y - h * 0.45, w * 0.32, h * 0.2, 0, 0, 7), q.fill());
        q.fillStyle = 'rgba(0,0,0,.2)';
        q.fillRect(a + w - 9, y - h + 6, 9, h - 6);
        if (kind === 2) ((q.fillStyle = '#d9d9d6'), q.fillRect(a, y - h, w, 9));
        a += w + 6 + r() * 12;
      }
    }
  },
  live({ x, t }) {
    // strips of sachets, each swinging a little out of step
    for (let i = 0; i < 9; i++) {
      x.save();
      x.translate(66 + i * 119, -10);
      x.rotate(Math.sin(t * 1.6 + i * 1.3) * 0.025);
      for (let k = 0; k < 6; k++) {
        x.fillStyle = PACK[(i * 5) % 6];
        x.fillRect(-46, k * 92, 92, 88);
        x.fillStyle = 'rgba(255,255,255,.9)';
        x.beginPath();
        x.ellipse(0, k * 92 + 44, 28, 17, -0.2, 0, 7);
        x.fill();
        x.fillStyle = 'rgba(255,255,255,.25)';
        x.fillRect(-46, k * 92, 92, 9);
      }
      x.restore();
    }
  },
  box: { x: 100, y: 330, w: 880, h: 740, pad: 76 },
  move: 'swing',
  from: [0.5, -0.1],
  panel(x, a, { K, line, s }) {
    for (const d of [160, a.w - 160])
      line(
        x,
        [
          [a.x + d, a.y + 30],
          [a.x + a.w / 2, a.y - 110],
        ],
        '#e8dcc0',
        6,
      );
    K.shadow(x, 'rgba(0,0,0,.6)', 34, 0, 18);
    x.fillStyle = '#c79a62';
    K.sheet(x, a.x, a.y, a.w, a.h, K.rng('card' + (s.i % 3)), { rough: 7, step: 30 });
    x.fill();
    K.noShadow(x);
    x.save();
    x.clip();
    x.drawImage(
      s.keep('board', () => {
        const c = K.make(900, 760),
          q = c.getContext('2d');
        for (let i = 0; i < 900; i += 14) ((q.fillStyle = `rgba(90,50,15,${i % 28 ? 0.05 : 0.11})`), q.fillRect(i, 0, 7, 760));
        q.drawImage(K.noise(900, 760, 'cb', { alpha: 40, scale: 2 }), 0, 0);
        return c;
      }),
      a.x - 5,
      a.y - 5,
    );
    x.restore();
  },
  skin: {
    font: 'PermanentMarker',
    ink: '#23160c',
    hot: '#a81414',
    enter: 'write',
    perBeat: 0.5,
    max: 150,
    itemMax: 82,
    numberMax: 230,
  },
  words: {
    font: 'LilitaOne',
    y: 1440,
    back: (x, w, h) => ((x.fillStyle = 'rgba(28,14,6,.88)'), x.fillRect(-540, -h / 2 - 34, 1080, h + 68)),
    w: 960,
    lines: 1,
    h: 120,
    max: 92,
    color: '#fff',
    hot: '#ffd22e',
    outline: '#24130a',
    outlineWidth: 24,
  },
});
