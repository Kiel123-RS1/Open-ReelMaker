// The view from a small submarine: brass, rivets, bubbles, and fish that couldn't care less.
import { world } from './_world.js';
export default world({
  name: 'porthole',
  title: 'Submarine window',
  about:
    'Looking out of a submarine at fish and bubbles, with words on a riveted brass plate. Good for deep dives into a subject.',
  goodFor: ['science', 'explainers', 'nature', 'kids', 'curiosities', 'mysteries'],
  aka: ['submarine', 'porthole', 'underwater', 'deep dive', 'ocean'],
  voiceStyle: 'documentary',
  music: 'hum',
  sounds: { scene: 'pop', number: 'stamp', item: 'pop', total: 'bell', yes: 'bell' },
  live({ x, t, W, grad, dot, K, s, r }) {
    x.fillStyle = grad(x, 0, 700, 0, 1500, '#2aa3b8', '#0d5a7d', '#06283f');
    x.fillRect(0, 640, W, 900);
    x.fillStyle = 'rgba(255,255,255,.06)';
    for (let i = 0; i < 5; i++) {
      const a = i * 230 + Math.sin(t * 0.5 + i) * 40;
      x.beginPath();
      x.moveTo(a, 640);
      x.lineTo(a + 90, 640);
      x.lineTo(a - 160, 1540);
      x.lineTo(a - 330, 1540);
      x.fill();
    }
    for (const [i, [e, y, v, z]] of [
      ['🐠', 900, 90, 120],
      ['🐟', 1180, -70, 150],
      ['🐡', 1050, 55, 110],
      ['🐙', 1330, 26, 170],
    ].entries()) {
      const w = 1300,
        at = ((((t * v + i * 390) % w) + w) % w) - 110,
        p = s.keep('f' + e, () => K.pictogram(e, 200));
      x.save();
      x.translate(at, y + Math.sin(t * 2 + i) * 14);
      x.scale(v > 0 ? -1 : 1, 1);
      x.rotate(Math.sin(t * 5 + i) * 0.05);
      x.drawImage(p, -z / 2, -z / 2, z, z);
      x.restore();
    }
    for (let i = 0; i < 26; i++) {
      const a = 180 + r() * 720,
        v = 60 + r() * 120,
        y = 1500 - ((t * v + r() * 900) % 900);
      x.strokeStyle = 'rgba(255,255,255,.6)';
      x.lineWidth = 3;
      x.beginPath();
      x.arc(a + Math.sin(t * 2 + i) * 14, y, 5 + r() * 16, 0, 7);
      x.stroke();
    }
    x.drawImage(
      s.keep('hull', () => {
        const c = K.make(1080, 1920),
          q = c.getContext('2d'),
          q2 = K.rng('hull');
        q.fillStyle = '#3d4a4c';
        q.fillRect(0, 0, 1080, 1920);
        q.drawImage(K.noise(1080, 1920, 'hull', { alpha: 26, scale: 3 }), 0, 0);
        for (const y of [210, 1590]) ((q.fillStyle = '#2b3537'), q.fillRect(0, y, 1080, 8));
        for (let i = 0; i < 14; i++)
          for (const y of [180, 1620]) (dot(q, 40 + i * 77, y, 13, '#5d6d6f'), dot(q, 36 + i * 77, y - 4, 6, '#8b9c9d'));
        q.globalCompositeOperation = 'destination-out';
        dot(q, 540, 1120, 385, '#000');
        q.globalCompositeOperation = 'source-over';
        for (const [R, w, c2] of [
          [424, 78, '#a9772f'],
          [424, 54, '#d6a24a'],
          [448, 8, '#f1cf86'],
          [392, 10, '#7a531c'],
        ])
          (q.beginPath(), q.arc(540, 1120, R, 0, 7), (q.lineWidth = w), (q.strokeStyle = c2), q.stroke());
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283;
          dot(q, 540 + Math.cos(a) * 424, 1120 + Math.sin(a) * 424, 17, '#8a5e22');
          dot(q, 536 + Math.cos(a) * 424, 1116 + Math.sin(a) * 424, 9, '#f1cf86');
        }
        return c;
      }),
      0,
      0,
    );
  },
  box: { x: 110, y: 240, w: 860, h: 440, pad: 46 },
  move: 'drop',
  panel(x, a, { K, grad, dot }) {
    K.shadow(x, 'rgba(0,0,0,.5)', 26, 0, 12);
    x.fillStyle = grad(x, a.x, a.y, a.x + a.w, a.y + a.h, '#e6bd6a', '#c8923a', '#dcae58');
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 26);
    x.fill();
    K.noShadow(x);
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      dot(x, a.x + 30 + i * (a.w - 60), a.y + 30 + j * (a.h - 60), 11, '#7a531c');
  },
  skin: { font: 'RubikBold', ink: '#33230d', hot: '#8c1f14', enter: 'cut', max: 130, itemMax: 72, numberMax: 210, gap: 8 },
  words: { font: 'RubikBold', y: 1690, w: 940, h: 150, color: '#f4ead2', hot: '#ffc75a', max: 74 },
});
