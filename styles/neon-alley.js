// A wet back street at night. The words are a sign on the wall, and every light lies upside down in the puddles.
import { world } from './_world.js';
const C = ['#ff3d81', '#28e0ff', '#ffc53a', '#7dff6a'];
export default world({
  name: 'neon-alley',
  title: 'Neon street',
  about: 'A rainy street at night with glowing signs reflected in the wet road. Moody, for night-time and city stories.',
  goodFor: ['city', 'nightlife', 'gaming', 'tech', 'music', 'mysteries'],
  aka: ['neon street', 'cyberpunk', 'neon signs', 'night city', 'neon alley'],
  voiceStyle: 'late-night',
  music: 'tape',
  sounds: { scene: 'beep', number: 'beep', item: 'click', total: 'beep', yes: 'beep' },
  back(q, { W, H, grad, r }) {
    q.fillStyle = '#0a0913';
    q.fillRect(0, 0, W, H);
    for (const d of [0, 1]) {
      q.save();
      if (d) (q.translate(W, 0), q.scale(-1, 1));
      for (let i = 0; i < 4; i++) {
        const w = 300 - i * 62;
        q.fillStyle = ['#15121f', '#1b1729', '#231c35', '#2c2243'][i];
        q.beginPath();
        q.moveTo(0, 0);
        q.lineTo(w, 60 + i * 210);
        q.lineTo(w, 1300);
        q.lineTo(0, 1420);
        q.fill();
        for (let k = 0; k < 14; k++)
          ((q.fillStyle = `rgba(255,${190 + r() * 60},120,${r() > 0.55 ? 0.55 : 0.07})`),
            q.fillRect(16 + r() * (w - 70), 260 + k * 74 + i * 30, 30, 40));
      }
      q.restore();
    }
    q.fillStyle = grad(q, 0, 1300, 0, H, '#171226', '#08070f');
    q.fillRect(0, 1300, W, H);
  },
  box: { x: 130, y: 270, w: 820, h: 720, pad: 64 },
  move: 'cut',
  panel(x, a, { s, K, t }) {
    const c = C[s.i % 4],
      f = Math.floor(s.t * 30),
      on = s.i === 0 || f > 7 || [0, 1, 0, 0, 1, 1, 0, 1][f];
    x.fillStyle = 'rgba(12,9,22,.88)';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 40);
    x.fill();
    x.globalAlpha = on ? 1 : 0.25;
    K.shadow(x, c, 46, 0, 0);
    x.strokeStyle = c;
    x.lineWidth = 12;
    x.stroke();
    K.shadow(x, c, 18, 0, 0);
    x.strokeStyle = '#fff';
    x.lineWidth = 4;
    x.stroke();
  },
  skin: ({ s }) => ({
    font: 'RubikBold',
    ink: '#fdf7ff',
    hot: C[s.i % 4],
    enter: 'cut',
    max: 150,
    itemMax: 80,
    numberMax: 230,
    paper: (x) => ((x.shadowColor = C[(s.i + 1) % 4]), (x.shadowBlur = 26)),
  }),
  over({ x, s, t, r, K, W }) {
    // what's above, upside down and broken by ripples
    const small = s.keep('refl', () => K.make(270, 200)),
      q = small.getContext('2d');
    q.save();
    q.translate(0, 200);
    q.scale(1, -1);
    q.drawImage(x.canvas, 0, 230, 1080, 800, 0, 0, 270, 200);
    q.restore();
    x.globalAlpha = 0.62;
    for (let i = 0; i < 40; i++)
      x.drawImage(small, 0, i * 5, 270, 5, Math.sin(t * 3 + i * 0.7) * (4 + i * 0.5), 1310 + i * 15.2, W, 15.6);
    x.globalAlpha = 1;
    x.strokeStyle = 'rgba(190,215,255,.3)';
    x.lineWidth = 2.5;
    x.beginPath();
    for (let i = 0; i < 90; i++) {
      const a = r() * 1140,
        y = ((r() * 2000 + t * (1700 + r() * 700)) % 2000) - 60;
      x.moveTo(a, y);
      x.lineTo(a - 9, y + 58);
    }
    x.stroke();
    for (let i = 0; i < 9; i++) {
      const k = (t * 1.6 + i * 0.37) % 1,
        g = K.rng(`rp${i}/${Math.floor(t * 1.6 + i * 0.37)}`);
      x.strokeStyle = `rgba(200,220,255,${0.5 * (1 - k)})`;
      x.beginPath();
      x.ellipse(g() * 1080, 1400 + g() * 500, 60 * k, 18 * k, 0, 0, 7);
      x.stroke();
    }
  },
  words: { font: 'RubikBold', y: 1170, w: 940, max: 86, color: '#fff', hot: '#ffc53a', outline: '#0a0913', outlineWidth: 22 },
});
