// A jar on a kitchen shelf. It turns to show a new label for each scene, and whatever is inside keeps bubbling.
import { world } from './_world.js';
const JAM = [
  ['#b3202c', '#e8505b'],
  ['#c96a12', '#f5a83a'],
  ['#5b2a6e', '#9a5bb0'],
  ['#5c7a1f', '#a4bf4a'],
];
export default world({
  name: 'jam-jar',
  title: 'Jar label',
  about: 'A glass jar turns on a kitchen shelf to show a new label each time. Homely, for food, small brands and tips.',
  goodFor: ['food', 'small business', 'recipes', 'home', 'wellness', 'products'],
  aka: ['jar', 'jam jar', 'label', 'homemade', 'product label'],
  voiceStyle: 'friend',
  music: 'cafe',
  sounds: { scene: 'plate', number: 'plate', item: 'pop', total: 'bell', yes: 'bell' },
  back(q, { W, H, grad, line }) {
    q.fillStyle = '#d9e4d3';
    q.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 16; j++) ((q.fillStyle = (i + j) % 2 ? '#cfdcc8' : '#dfe9d9'), q.fillRect(i * 126, j * 126, 122, 122));
    q.fillStyle = grad(q, 0, 1420, 0, 1520, '#b87a45', '#8a5529');
    q.fillRect(0, 1420, W, 100);
    q.fillStyle = 'rgba(0,0,0,.18)';
    q.fillRect(0, 1520, W, 26);
    for (let i = 0; i < 6; i++)
      line(
        q,
        [
          [0, 1436 + i * 14],
          [W, 1440 + i * 13],
        ],
        'rgba(70,35,10,.18)',
        3,
      );
  },
  live({ x, s, t, grad, dot, r }) {
    const [d, l] = JAM[s.i % 4];
    x.fillStyle = 'rgba(40,30,20,.25)';
    x.beginPath();
    x.ellipse(540, 1430, 440, 30, 0, 0, 7);
    x.fill();
    const body = () => {
      x.beginPath();
      x.moveTo(300, 330);
      x.lineTo(780, 330);
      x.bezierCurveTo(960, 380, 975, 460, 975, 560);
      x.lineTo(975, 1330);
      x.quadraticCurveTo(975, 1425, 880, 1425);
      x.lineTo(200, 1425);
      x.quadraticCurveTo(105, 1425, 105, 1330);
      x.lineTo(105, 560);
      x.bezierCurveTo(105, 460, 120, 380, 300, 330);
    };
    x.save();
    body();
    x.fillStyle = '#eef6f2';
    x.fill();
    x.clip();
    x.fillStyle = grad(x, 105, 0, 975, 0, d, l, d);
    x.beginPath();
    x.moveTo(0, 1920);
    for (let a = 0; a <= 1080; a += 30) x.lineTo(a, 470 + Math.sin(a / 90 + t * 1.4) * 7);
    x.lineTo(1080, 1920);
    x.fill();
    for (let i = 0; i < 26; i++) {
      const y = 1420 - ((t * (40 + r() * 60) + r() * 940) % 940);
      dot(x, 130 + r() * 820, y, 5 + r() * 15, 'rgba(255,255,255,.22)');
    }
    x.restore();
    body();
    x.strokeStyle = 'rgba(255,255,255,.85)';
    x.lineWidth = 12;
    x.stroke();
    x.fillStyle = grad(x, 270, 0, 810, 0, '#9a9ea3', '#eef0f2', '#8b9095');
    x.beginPath();
    x.roundRect(262, 215, 556, 120, 18);
    x.fill();
    x.fillStyle = 'rgba(0,0,0,.16)';
    for (let i = 0; i < 22; i++) x.fillRect(276 + i * 25, 225, 6, 100);
  },
  box: { x: 150, y: 560, w: 780, h: 740, pad: 70 },
  move: 'flip',
  panel(x, a, { s, K }) {
    const [d] = JAM[s.i % 4];
    x.fillStyle = '#fbf6e8';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 40);
    x.fill();
    x.strokeStyle = d;
    x.lineWidth = 9;
    x.beginPath();
    x.roundRect(a.x + 20, a.y + 20, a.w - 40, a.h - 40, 26);
    x.stroke();
    x.lineWidth = 3;
    x.beginPath();
    x.roundRect(a.x + 36, a.y + 36, a.w - 72, a.h - 72, 16);
    x.stroke();
    K.noShadow(x);
  },
  skin: ({ s }) => ({
    font: 'Yeseva',
    ink: '#33261e',
    hot: JAM[s.i % 4][0],
    enter: 'cut',
    max: 136,
    itemMax: 78,
    numberMax: 210,
  }),
  over({ x }) {
    x.fillStyle = 'rgba(255,255,255,.34)';
    x.beginPath();
    x.roundRect(134, 520, 26, 700, 13);
    x.fill();
  },
  words: { font: 'Yeseva', y: 1680, w: 940, max: 86, color: '#33261e', hot: '#b3202c' },
});
