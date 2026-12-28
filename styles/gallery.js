// A quiet museum room. The words hang in a gold frame, and visitors walk past in front.
import { world } from './_world.js';
export default world({
  name: 'gallery',
  title: 'Museum wall',
  about: 'Words hang in a gold frame on a museum wall, with a spotlight and visitors passing by. Dry humour works well here.',
  goodFor: ['art', 'comedy', 'quotes', 'history', 'opinions', 'culture'],
  aka: ['museum', 'gallery', 'art gallery', 'picture frame'],
  voiceStyle: 'documentary',
  music: 'piano',
  sounds: { scene: 'none', number: 'tick', item: 'tick', total: 'tick', yes: 'tick' },
  each: true,
  back(q, { W, H, s, glow, grad }) {
    q.fillStyle = ['#7a2e33', '#2f4a45', '#34406b', '#6b5534'][s.i % 4];
    q.fillRect(0, 0, W, 1440);
    glow(q, 540, 620, 900, '255,226,170', 0.42);
    q.fillStyle = 'rgba(0,0,0,.18)';
    q.fillRect(0, 1370, W, 14);
    q.fillStyle = '#efe5d2';
    q.fillRect(0, 1384, W, 56);
    q.fillStyle = grad(q, 0, 1440, 0, H, '#8d6038', '#5b3a20');
    q.fillRect(0, 1440, W, H);
    q.strokeStyle = 'rgba(40,20,8,.35)';
    q.lineWidth = 3;
    for (let i = -9; i < 20; i++) (q.beginPath(), q.moveTo(i * 110, 1440), q.lineTo(540 + (i * 110 - 540) * 2.1, H), q.stroke());
  },
  box: { x: 110, y: 270, w: 860, h: 780, pad: 120 },
  move: 'swing',
  from: [0.5, -0.12],
  panel(x, a, { K, grad, line }) {
    line(
      x,
      [
        [a.x + 200, a.y + 8],
        [a.x + a.w / 2, a.y - 96],
        [a.x + a.w - 200, a.y + 8],
      ],
      'rgba(20,14,10,.7)',
      4,
    );
    K.shadow(x, 'rgba(0,0,0,.55)', 40, 10, 26);
    x.fillStyle = grad(x, a.x, a.y, a.x + a.w, a.y + a.h, '#f3d58a', '#a87625', '#e8bf62', '#8c5e19');
    x.fillRect(a.x, a.y, a.w, a.h);
    K.noShadow(x);
    for (const [d, c, w] of [
      [22, 'rgba(80,45,5,.55)', 6],
      [32, 'rgba(255,240,190,.7)', 5],
      [60, 'rgba(80,45,5,.6)', 8],
    ])
      ((x.strokeStyle = c), (x.lineWidth = w), x.strokeRect(a.x + d, a.y + d, a.w - d * 2, a.h - d * 2));
    x.fillStyle = '#f7f1e3';
    x.fillRect(a.x + 66, a.y + 66, a.w - 132, a.h - 132);
    x.fillStyle = 'rgba(60,40,20,.14)';
    x.fillRect(a.x + 66, a.y + 66, a.w - 132, 12);
  },
  skin: { font: 'Gloock', ink: '#2b2320', hot: '#a8322a', enter: 'cut', max: 136, itemMax: 70, numberMax: 200 },
  over({ x, s, t, K, text }) {
    x.fillStyle = '#f7f1e3';
    x.fillRect(430, 1130, 220, 96);
    text(s.reel.title?.slice(0, 18) ?? '', 540, 1172, '24px "OldStandardBold"', '#2b2320', 'center');
    text(`No. ${s.i + 1}`, 540, 1206, '22px "OldStandardBold"', '#6b5a4c', 'center');
    // visitors in silhouette, a step every quarter second
    for (const [i, [v, z]] of [
      [95, 1],
      [-70, 0.86],
    ].entries()) {
      const at = (((((Math.floor(t * 8) / 8) * v + i * 620) % 1500) + 1500) % 1500) - 200,
        step = Math.sin(Math.floor(t * 8) * 1.2 + i) * 26,
        up = Math.abs(step) * 0.2;
      x.save();
      x.translate(at, 1640 + i * 24 - up);
      x.scale(z * Math.sign(v), z);
      x.fillStyle = '#1c1412';
      x.beginPath();
      x.arc(0, -420, 52, 0, 7);
      if (i) x.arc(-34, -450, 30, 0, 7);
      x.fill();
      x.beginPath();
      x.moveTo(-62, -340);
      x.quadraticCurveTo(0, -386, 62, -340);
      x.lineTo(i ? 92 : 56, -110);
      x.lineTo(i ? -92 : -56, -110);
      x.fill();
      x.lineWidth = 36;
      x.lineCap = 'round';
      x.strokeStyle = '#1c1412';
      for (const d of [1, -1]) (x.beginPath(), x.moveTo(d * 18, -130), x.lineTo(d * 18 + step * d, 30), x.stroke());
      x.restore();
    }
  },
  words: { font: 'Gloock', y: 1790, w: 960, lines: 1, h: 90, max: 68, color: '#fff6e4', hot: '#ffd27a', glow: 'rgba(0,0,0,.9)' },
});
