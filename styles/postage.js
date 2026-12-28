// A sheet of stamps. Each scene is a new stamp, and the postmark bangs down on it a moment later.
import { world } from './_world.js';
const INK = [
  ['#2f6b5e', '#f6efdb'],
  ['#b7402f', '#f8ecd9'],
  ['#2d4f8a', '#f3efe2'],
  ['#8a5a1e', '#f8f0dc'],
  ['#6b3f7a', '#f6ecee'],
];
export default world({
  name: 'postage',
  title: 'Postage stamps',
  about: 'Each scene is a postage stamp stuck on an envelope, then a postmark bangs down on it. Neat and collectable.',
  goodFor: ['travel', 'countries', 'history', 'letters', 'facts', 'culture'],
  aka: ['stamps', 'postage', 'envelope', 'mail'],
  voiceStyle: 'documentary',
  music: 'cafe',
  sounds: { scene: 'paper', number: 'stamp', item: 'tick', total: 'stamp', yes: 'stamp' },
  back(q, { W, H, K }) {
    q.fillStyle = '#e4cfa6';
    q.fillRect(0, 0, W, H);
    q.drawImage(K.noise(W, H, 'env', { alpha: 26, scale: 3 }), 0, 0);
    // the edge of an airmail envelope
    for (const y of [0, H - 70])
      for (let i = -1; i < 14; i++) {
        q.fillStyle = i % 2 ? '#2d4f8a' : '#b7402f';
        q.beginPath();
        q.moveTo(i * 90, y);
        q.lineTo(i * 90 + 58, y);
        q.lineTo(i * 90 + 32, y + 70);
        q.lineTo(i * 90 - 26, y + 70);
        q.fill();
      }
  },
  box: { x: 110, y: 240, w: 860, h: 1080, pad: 90, top: 100, low: 170 },
  move: 'slap',
  panel(x, a, { K, s, text }) {
    const [c, p] = INK[s.i % 5];
    K.shadow(x, 'rgba(70,40,10,.4)', 20, 0, 10);
    x.fillStyle = '#fbf7ec';
    x.beginPath();
    // the perforated edge, one bite at a time
    const n = 18,
      m = 23,
      R = 13;
    x.moveTo(a.x, a.y);
    for (let i = 0; i < n; i++)
      (x.lineTo(a.x + (i + 0.5) * (a.w / n) - R, a.y), x.arc(a.x + (i + 0.5) * (a.w / n), a.y, R, Math.PI, 0, true));
    x.lineTo(a.x + a.w, a.y);
    for (let i = 0; i < m; i++)
      (x.lineTo(a.x + a.w, a.y + (i + 0.5) * (a.h / m) - R),
        x.arc(a.x + a.w, a.y + (i + 0.5) * (a.h / m), R, -Math.PI / 2, Math.PI / 2, true));
    x.lineTo(a.x + a.w, a.y + a.h);
    for (let i = n - 1; i >= 0; i--)
      (x.lineTo(a.x + (i + 0.5) * (a.w / n) + R, a.y + a.h), x.arc(a.x + (i + 0.5) * (a.w / n), a.y + a.h, R, 0, Math.PI, true));
    x.lineTo(a.x, a.y + a.h);
    for (let i = m - 1; i >= 0; i--)
      (x.lineTo(a.x, a.y + (i + 0.5) * (a.h / m) + R),
        x.arc(a.x, a.y + (i + 0.5) * (a.h / m), R, Math.PI / 2, -Math.PI / 2, true));
    x.closePath();
    x.fill();
    K.noShadow(x);
    x.fillStyle = c;
    x.fillRect(a.x + 50, a.y + 50, a.w - 100, a.h - 100);
    x.strokeStyle = p;
    x.lineWidth = 5;
    x.strokeRect(a.x + 68, a.y + 68, a.w - 136, a.h - 136);
    text((s.handle || 'OPEN POST').toUpperCase(), a.x + 96, a.y + a.h - 100, '40px "OldStandardBold"', p);
    text(`${(s.i + 1) * 5}c`, a.x + a.w - 96, a.y + a.h - 96, '64px "OldStandardBold"', p, 'right');
  },
  skin: ({ s }) => ({
    font: 'Gloock',
    ink: INK[s.i % 5][1],
    hot: '#ffd98a',
    enter: 'cut',
    max: 140,
    itemMax: 78,
    numberMax: 220,
  }),
  over({ x, s }) {
    const f = Math.floor((s.t - 0.55) * 30);
    if (f < 0) return;
    const k = [1.5, 1.08, 1][Math.min(2, f)];
    x.translate(850, 1330);
    x.rotate(-0.2);
    x.scale(k, k);
    x.globalAlpha = 0.78;
    x.strokeStyle = '#1b1a1e';
    x.lineWidth = 7;
    for (const r of [128, 92]) (x.beginPath(), x.arc(0, 0, r, 0, 7), x.stroke());
    x.fillStyle = '#1b1a1e';
    x.textAlign = 'center';
    x.font = '30px "CousineBold"';
    x.fillText('SCENE', 0, -8);
    x.font = '46px "CousineBold"';
    x.fillText(`${s.i + 1}/${s.scenes.length}`, 0, 36);
    for (let i = -3; i <= 3; i++) {
      x.beginPath();
      for (let a = 0; a <= 420; a += 20) x.lineTo(-150 - a, i * 30 + Math.sin(a / 38) * 8);
      x.stroke();
    }
  },
  words: { font: 'Gloock', y: 1600, color: '#3a2413', hot: '#b7402f', max: 78 },
});
