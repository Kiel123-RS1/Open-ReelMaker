// The side of a jeepney: chrome, painted stripes, stars and a route board. The street slides past underneath.
import { world } from './_world.js';
export default world({
  name: 'jeepney',
  title: 'Jeepney',
  about:
    'The painted side of a jeepney with chrome, stripes and a route board, rolling down the street. Loud and proudly Filipino.',
  goodFor: ['filipino life', 'commuting', 'comedy', 'travel', 'food', 'opinions'],
  aka: ['jeepney', 'jeep', 'pinoy', 'filipino street'],
  voiceStyle: 'friend',
  music: 'funk',
  sounds: { scene: 'bell', number: 'bell', item: 'tick', total: 'bell', yes: 'bell' },
  back(q, { W, H, grad }) {
    q.fillStyle = grad(q, 0, 0, 0, 1500, '#ffb347', '#ffd98a');
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#4b4a52';
    q.fillRect(0, 1500, W, 420);
  },
  live({ x, t, dot, star, grad, line }) {
    const go = t * 300,
      bump = [0, -4, 0, 3][Math.floor(t * 6) % 4];
    // houses and wires sliding by
    for (let i = 0; i < 9; i++) {
      const a = ((((i * 260 - go * 0.35) % 2340) + 2340) % 2340) - 260,
        h = 190 + ((i * 73) % 150);
      x.fillStyle = ['#e07a5f', '#5fa8a0', '#c56a8c', '#8073ac'][i % 4];
      x.fillRect(a, 230 - h + 160, 250, h);
      x.fillStyle = 'rgba(40,20,40,.5)';
      for (let k = 0; k < 3; k++) x.fillRect(a + 26 + k * 74, 230 - h + 196, 46, 56);
    }
    x.fillStyle = '#ffe9a8';
    for (let i = 0; i < 6; i++) x.fillRect(((((i * 260 - go) % 1560) + 1560) % 1560) - 260, 1850, 150, 18);
    x.translate(0, bump);
    x.fillStyle = grad(x, 0, 330, 0, 420, '#f4f6f8', '#8d98a3', '#e8edf1');
    x.fillRect(-20, 330, 1120, 70);
    x.fillStyle = '#c8202f';
    x.fillRect(-20, 400, 1120, 1000);
    for (const [y, h, c] of [
      [1130, 46, '#ffd21f'],
      [1176, 46, '#1667b8'],
      [1222, 46, '#f8f8f4'],
      [1268, 46, '#1f9a55'],
    ])
      ((x.fillStyle = c), x.fillRect(-20, y, 1120, h));
    x.fillStyle = grad(x, 0, 1314, 0, 1420, '#eef2f5', '#8b95a0', '#dfe5ea', '#7b858f');
    x.fillRect(-20, 1314, 1120, 110);
    for (let i = 0; i < 9; i++)
      (dot(x, 60 + i * 120, 1368, 24, '#5e6872'), dot(x, 57 + i * 120, 1365, 19, i % 2 ? '#ffb01f' : '#e23d2e'));
    for (const [px, k] of [
      [215, 1],
      [865, -1],
    ]) {
      dot(x, px, 1500, 172, '#2a2529');
      dot(x, px, 1500, 150, '#19171a');
      dot(x, px, 1500, 84, '#c9d0d6');
      x.save();
      x.translate(px, 1500);
      x.rotate(t * 5 * Math.abs(k));
      star(x, 0, 0, 76, 34, 6, '#e23d2e', 0);
      dot(x, 0, 0, 20, '#ffd21f');
      x.restore();
    }
    line(
      x,
      [
        [-20, 400],
        [1100, 400],
      ],
      '#ffd21f',
      10,
    );
  },
  box: { x: 80, y: 440, w: 920, h: 650, pad: 60 },
  move: 'slide',
  panel(x, a, { K, star, s }) {
    K.shadow(x, 'rgba(60,0,10,.5)', 22, 0, 10);
    x.fillStyle = '#fff8e2';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 36);
    x.fill();
    K.noShadow(x);
    x.strokeStyle = '#1667b8';
    x.lineWidth = 14;
    x.beginPath();
    x.roundRect(a.x + 16, a.y + 16, a.w - 32, a.h - 32, 26);
    x.stroke();
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      star(x, a.x + 22 + i * (a.w - 44), a.y + 22 + j * (a.h - 44), 38, 17, 5, ['#ffd21f', '#1f9a55'][s.i % 2]);
  },
  skin: { font: 'LilitaOne', ink: '#1a2a55', hot: '#d11f2d', enter: 'pop', max: 156, itemMax: 86, numberMax: 240 },
  words: {
    font: 'LilitaOne',
    y: 1745,
    w: 960,
    lines: 1,
    h: 110,
    max: 90,
    color: '#fff',
    hot: '#ffd21f',
    outline: '#1d1a22',
    outlineWidth: 24,
  },
});
