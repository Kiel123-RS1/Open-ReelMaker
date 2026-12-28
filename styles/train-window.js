// A seat by the window. Fields, hills and poles go by at their own speeds, and the light changes as the reel goes on.
import { world } from './_world.js';
const SKY = [
  ['#9ad4ef', '#fbe9c0', '#7fae5a', '#5a8a43'],
  ['#f7b46a', '#fbe0a8', '#a98a3f', '#6f6a35'],
  ['#d9705f', '#f6b98a', '#6d5a53', '#4a4246'],
  ['#2a2a5c', '#7a5a8c', '#2c3352', '#1b2140'],
];
export default world({
  name: 'train-window',
  title: 'Train window',
  about:
    'The view from a train seat, with fields and poles sliding past while the day turns to dusk. For journeys and quiet thoughts.',
  goodFor: ['travel', 'reflections', 'storytelling', 'music', 'life', 'countryside'],
  aka: ['train', 'train window', 'train ride', 'window seat'],
  voiceStyle: 'storyteller',
  music: 'lantern',
  sounds: { scene: 'none', number: 'tick', item: 'tick', total: 'bell', yes: 'bell' },
  live({ x, s, t, go, grad, dot, K, line, W }) {
    const [a, b, c, d] = SKY[Math.min(3, Math.floor(go * 4))],
      u = t * 420;
    x.beginPath();
    x.roundRect(60, 960, 960, 640, 70);
    x.save();
    x.clip();
    x.fillStyle = grad(x, 0, 960, 0, 1400, a, b);
    x.fillRect(0, 940, W, 700);
    dot(x, 800 - go * 130, 1080 + go * 230, 54, go > 0.76 ? '#f4efd6' : '#fff3c9');
    const hills = (amp, base, speed, len, col) => {
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(0, 1700);
      for (let p = 0; p <= W; p += 24) {
        const q = p + u * speed;
        x.lineTo(p, base - Math.abs(Math.sin(q / len)) * amp - Math.sin(q / (len * 0.31)) * amp * 0.2);
      }
      x.lineTo(W, 1700);
      x.fill();
    };
    hills(120, 1390, 0.05, 330, d);
    hills(60, 1430, 0.16, 210, c);
    for (let i = 0; i < 7; i++) {
      const r = K.rng('t' + i),
        px = ((((i * 230 + r() * 90 - u * 0.4) % 1500) + 1500) % 1500) - 160,
        h = 60 + r() * 60;
      x.fillStyle = d;
      if (i % 3)
        (x.beginPath(), x.ellipse(px, 1440 - h * 0.6, h * 0.5, h * 0.62, 0, 0, 7), x.fill(), x.fillRect(px - 5, 1430, 10, 40));
      else
        (x.fillRect(px - 50, 1396, 100, 64),
          x.beginPath(),
          x.moveTo(px - 62, 1400),
          x.lineTo(px, 1350),
          x.lineTo(px + 62, 1400),
          x.fill(),
          (x.fillStyle = go > 0.5 ? '#ffd27a' : 'rgba(255,255,255,.5)'),
          x.fillRect(px - 14, 1416, 28, 26));
    }
    x.fillStyle = c;
    x.fillRect(0, 1452, W, 200);
    x.fillStyle = 'rgba(0,0,0,.16)';
    for (let i = 0; i < 22; i++) x.fillRect(((((i * 90 - u * 2.4) % 1980) + 1980) % 1980) - 200, 1500 + (i % 3) * 32, 120, 8);
    const px = ((-u * 3.4) % 2600) + 2300;
    x.fillStyle = '#33291f';
    x.fillRect(px, 940, 24, 700);
    x.strokeStyle = 'rgba(40,30,25,.8)';
    x.lineWidth = 4;
    for (const y of [1010, 1040])
      (x.beginPath(),
        x.moveTo(0, y + Math.sin(u / 380) * 14),
        x.quadraticCurveTo(540, y + 46, W, y - Math.sin(u / 380) * 14),
        x.stroke());
    x.fillStyle = 'rgba(255,255,255,.1)';
    x.beginPath();
    x.moveTo(200, 960);
    x.lineTo(380, 960);
    x.lineTo(160, 1600);
    x.lineTo(-20, 1600);
    x.fill();
    x.restore();
    // the carriage, with a hole where the window is, rocking a little
    x.drawImage(
      s.keep('car', () => {
        const e = K.make(1080, 1980),
          q = e.getContext('2d');
        q.fillStyle = '#e9dcc3';
        q.fillRect(0, 0, 1080, 1980);
        q.fillStyle = '#7d3b33';
        q.fillRect(0, 1700, 1080, 280);
        q.fillStyle = '#a65247';
        q.beginPath();
        q.roundRect(-40, 1720, 560, 320, 60);
        q.roundRect(560, 1720, 560, 320, 60);
        q.fill();
        q.fillStyle = '#b08a56';
        q.fillRect(0, 1650, 1080, 40);
        q.fillStyle = '#c7b48d';
        q.beginPath();
        q.roundRect(28, 958, 1024, 704, 98);
        q.fill();
        q.globalCompositeOperation = 'destination-out';
        q.beginPath();
        q.roundRect(66, 996, 948, 628, 66);
        q.fill();
        return e;
      }),
      0,
      -30 + [0, 2, 0, -1, 3, 0][Math.floor(t * 7) % 6],
    );
  },
  box: { x: 90, y: 240, w: 900, h: 620 },
  skin: { font: 'Yeseva', ink: '#3b2a24', hot: '#a8372c', enter: 'write', perBeat: 0.5, max: 150, itemMax: 84, numberMax: 250 },
  words: { font: 'Yeseva', y: 1770, w: 960, lines: 1, h: 110, max: 84, color: '#fff2da', hot: '#ffcf7a' },
});
