// The board outside a small restaurant, on an easel, under a striped awning and two lamps that sway.
import { world } from './_world.js';
export default world({
  name: 'bistro-menu',
  title: 'Bistro board',
  about: 'A menu board on an easel under a striped awning, with lamps swaying. For food, prices and anything served as a list.',
  goodFor: ['food', 'restaurants', 'prices', 'lists', 'drinks', 'date ideas'],
  aka: ['menu', 'bistro', 'cafe', 'restaurant', 'menu board'],
  voiceStyle: 'calm',
  music: 'cafe',
  sounds: { scene: 'chalk', number: 'chalk', item: 'chalk', total: 'plate', yes: 'chalk' },
  back(q, { W, H, grad, r }) {
    q.fillStyle = '#8f4a3a';
    q.fillRect(0, 0, W, 1560);
    for (let j = 0; j < 40; j++)
      for (let i = -1; i < 10; i++)
        ((q.fillStyle = `rgba(${r() > 0.5 ? '255,200,170' : '40,10,5'},${0.05 + r() * 0.1})`),
          q.fillRect(i * 124 + (j % 2) * 62, j * 40, 118, 35));
    q.fillStyle = grad(q, 0, 1560, 0, H, '#8c8478', '#6d665c');
    q.fillRect(0, 1560, W, 360);
    for (let i = 0; i < 9; i++)
      ((q.fillStyle = i % 2 ? '#f6ecd8' : '#1f6a56'),
        q.beginPath(),
        q.moveTo(i * 120, 0),
        q.lineTo(i * 120 + 120, 0),
        q.lineTo(i * 120 + 120, 150),
        q.arc(i * 120 + 60, 150, 60, 0, Math.PI),
        q.fill());
    q.fillStyle = 'rgba(0,0,0,.28)';
    q.fillRect(0, 210, W, 40);
  },
  live({ x, t, glow, line, dot }) {
    line(
      x,
      [
        [250, 1190],
        [150, 1740],
      ],
      '#5a3a1e',
      34,
    );
    line(
      x,
      [
        [830, 1190],
        [930, 1740],
      ],
      '#5a3a1e',
      34,
    );
    line(
      x,
      [
        [540, 1190],
        [540, 1650],
      ],
      '#432a14',
      26,
    );
    for (const [i, a] of [90, 990].entries()) {
      x.save();
      x.translate(a, 170);
      x.rotate(Math.sin(t * 1.4 + i * 2) * 0.05);
      line(
        x,
        [
          [0, 0],
          [0, 130],
        ],
        '#1d1712',
        5,
      );
      x.fillStyle = '#1d1712';
      x.beginPath();
      x.moveTo(-26, 126);
      x.lineTo(26, 126);
      x.lineTo(60, 186);
      x.lineTo(-60, 186);
      x.fill();
      dot(x, 0, 194, 24, '#fff0b8');
      glow(x, 0, 200, 330, '255,214,130', 0.42);
      x.restore();
    }
  },
  box: { x: 130, y: 330, w: 820, h: 900, pad: 84 },
  move: 'swing',
  from: [0.5, 0],
  panel(x, a, { K, s }) {
    K.shadow(x, 'rgba(20,5,0,.6)', 34, 0, 18);
    x.fillStyle = '#6d4321';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, [90, 90, 14, 14]);
    x.fill();
    K.noShadow(x);
    x.fillStyle = '#22302c';
    x.beginPath();
    x.roundRect(a.x + 34, a.y + 34, a.w - 68, a.h - 68, [64, 64, 6, 6]);
    x.fill();
    x.save();
    x.clip();
    x.drawImage(
      s.keep('dust', () => K.noise(820, 900, 'bd', { alpha: 26, scale: 6, lo: 120 })),
      a.x,
      a.y,
    );
    x.restore();
  },
  skin: {
    font: 'Yeseva',
    numberFont: 'Gloock',
    titleFont: 'CabinSketch',
    ink: '#f7f1df',
    hot: '#ffc96b',
    title: '#ffc96b',
    enter: 'write',
    perBeat: 0.5,
    max: 140,
    itemMax: 78,
    numberMax: 220,
  },
  words: {
    font: 'Yeseva',
    y: 1460,
    w: 940,
    lines: 1,
    h: 110,
    max: 80,
    color: '#fff7e4',
    hot: '#ffc96b',
    back: (x, w, h) => (
      (x.fillStyle = 'rgba(28,14,8,.86)'),
      x.beginPath(),
      x.roundRect(-w / 2 - 36, -h / 2 - 18, w + 72, h + 36, 18),
      x.fill()
    ),
  },
});
