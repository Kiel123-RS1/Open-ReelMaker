// A flat landscape from dawn to night. The sun crosses the sky over the whole reel, with birds, clouds and one lit window.
import { world } from './_world.js';
const DAY = [
  ['#ffd9b0', '#ff9f86', '#d97b6c', '#a4576a', '#6b3f63'],
  ['#bfe8f5', '#8fd0c2', '#5fae92', '#3d8674', '#285f5c'],
  ['#ffe29a', '#f7a35c', '#d56f4c', '#97494d', '#5a3148'],
  ['#2f3a74', '#28346a', '#1f2a58', '#172046', '#0f1633'],
];
export default world({
  name: 'paper-hills',
  title: 'Day to night hills',
  about: 'Flat layered hills that go from dawn to night over the reel, with the sun crossing the sky. Hopeful and simple.',
  goodFor: ['motivation', 'reflections', 'nature', 'mornings', 'storytelling', 'wellness'],
  aka: ['hills', 'landscape', 'sunrise', 'sunset', 'day to night', 'flat landscape'],
  voiceStyle: 'calm',
  music: 'plucks',
  sounds: { scene: 'none', number: 'tick', item: 'tick', total: 'bell', yes: 'bell' },
  live({ x, go, t, W, H, K, dot, glow, star, r }) {
    const p = Math.min(2.999, go * 3),
      i = Math.floor(p),
      k = p - i,
      mix = (n) =>
        '#' +
        [1, 3, 5]
          .map((o) =>
            Math.round(K.mix(parseInt(DAY[i][n].slice(o, o + 2), 16), parseInt(DAY[i + 1][n].slice(o, o + 2), 16), k))
              .toString(16)
              .padStart(2, '0'),
          )
          .join('');
    x.fillStyle = mix(0);
    x.fillRect(0, 0, W, H);
    if (go > 0.72)
      for (let q = 0; q < 70; q++) star(x, r() * W, r() * 1100, 2 + r() * 5, 1, 4, `rgba(255,245,215,${(go - 0.72) * 3})`);
    const a = Math.PI * (1.08 - 1.2 * go),
      sx = 540 + Math.cos(a) * 520,
      sy = 1480 - Math.sin(a) * 560;
    glow(x, sx, sy, 330, '255,240,190', 0.5 * (1 - go));
    dot(x, sx, sy, 82, '#fff1c4');
    if (go > 0.7) (dot(x, 210, 1190 - (go - 0.7) * 260, 62, '#f6efd8'), dot(x, 236, 1176 - (go - 0.7) * 260, 54, mix(0)));
    x.fillStyle = `rgba(255,255,255,${0.75 - go * 0.6})`;
    for (const [c, y, z, v] of [
      [100, 1120, 1, 16],
      [700, 1220, 0.7, 24],
      [420, 1050, 0.55, 11],
    ]) {
      const px = ((c + t * v) % 1400) - 160;
      x.beginPath();
      x.ellipse(px, y, 120 * z, 34 * z, 0, 0, 7);
      x.ellipse(px - 40 * z, y - 26 * z, 50 * z, 42 * z, 0, 0, 7);
      x.ellipse(px + 40 * z, y - 32 * z, 62 * z, 52 * z, 0, 0, 7);
      x.fill();
    }
    for (let n = 1; n < 5; n++) {
      x.fillStyle = mix(n);
      x.beginPath();
      x.moveTo(0, H);
      for (let q = 0; q <= W; q += 18)
        x.lineTo(
          q,
          1230 + n * 120 - Math.sin(q / (300 - n * 34) + n * 1.9 + t * 0.012 * n) * (76 - n * 8) - Math.sin(q / 90 + n) * 10,
        );
      x.lineTo(W, H);
      x.fill();
      if (n === 3) {
        x.fillStyle = mix(4);
        x.fillRect(700, 1480, 90, 70);
        x.beginPath();
        x.moveTo(684, 1484);
        x.lineTo(745, 1428);
        x.lineTo(806, 1484);
        x.fill();
        x.fillStyle = go > 0.6 ? '#ffd676' : 'rgba(255,255,255,.4)';
        x.fillRect(730, 1498, 30, 30);
        for (const q of [120, 190, 250, 860, 930]) {
          x.fillStyle = mix(4);
          x.beginPath();
          x.moveTo(q, 1420 + (q % 40));
          x.lineTo(q + 32, 1580);
          x.lineTo(q - 32, 1580);
          x.fill();
        }
      }
    }
    x.strokeStyle = mix(4);
    x.lineWidth = 6;
    x.lineCap = 'round';
    for (let n = 0; n < 5; n++) {
      const px = ((t * 60 + n * 60 + 200) % 1400) - 150,
        py = 1010 + (n % 3) * 34 + Math.sin(t + n) * 14,
        w = Math.sin(t * 9 + n) * 12;
      x.beginPath();
      x.moveTo(px - 22, py - w);
      x.quadraticCurveTo(px - 8, py - 8, px, py);
      x.quadraticCurveTo(px + 8, py - 8, px + 22, py - w);
      x.stroke();
    }
  },
  box: { x: 90, y: 250, w: 900, h: 690 },
  skin: ({ go }) => ({
    font: 'LilitaOne',
    ink: go > 0.8 ? '#fff6dc' : '#3a2145',
    hot: go > 0.8 ? '#ffd676' : '#b3203c',
    enter: 'pop',
    max: 160,
    itemMax: 88,
    numberMax: 260,
  }),
  words: { font: 'LilitaOne', y: 1745, w: 960, max: 88, color: '#fff6dc', hot: '#ffd676' },
});
