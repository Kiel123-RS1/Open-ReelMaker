// Headlights on an empty road. The white lines come at you, and the words are on the signs you pass.
import { world } from './_world.js';
export default world({
  name: 'night-drive',
  title: 'Night drive',
  about:
    'Driving at night: road lines rush past, hills in the dark, and words on green road signs. Good for stories and big questions.',
  goodFor: ['stories', 'motivation', 'music', 'cars', 'travel', 'life'],
  aka: ['night drive', 'road signs', 'highway', 'late night'],
  voiceStyle: 'storyteller',
  music: 'lantern',
  back(q, { W, H, grad, dot, r, glow }) {
    q.fillStyle = grad(q, 0, 0, 0, 1130, '#070b1c', '#141c3e', '#51386b', '#d0695a');
    q.fillRect(0, 0, W, 1130);
    for (let i = 0; i < 150; i++) dot(q, r() * W, r() * 760, 1 + r() * 2.4, `rgba(255,255,255,${0.2 + r() * 0.7})`);
    glow(q, 540, 1130, 520, '255,170,110', 0.55);
    for (const [c, y, k] of [
      ['#2b2547', 1010, 120],
      ['#191a33', 1070, 80],
    ]) {
      q.fillStyle = c;
      q.beginPath();
      q.moveTo(0, 1140);
      for (let x = 0; x <= W; x += 20) q.lineTo(x, y - Math.abs(Math.sin(x / 210 + k)) * k - Math.sin(x / 47) * 12);
      q.lineTo(W, 1140);
      q.fill();
    }
    q.fillStyle = '#0b0d18';
    q.fillRect(0, 1130, W, H - 1130);
    q.fillStyle = '#1c1e2b';
    q.beginPath();
    q.moveTo(505, 1130);
    q.lineTo(575, 1130);
    q.lineTo(1380, H);
    q.lineTo(-300, H);
    q.fill();
  },
  live({ x, t }) {
    const at = (z) => 1130 + 790 / z; // z is how far off it is: 1 is under the bumper
    for (let i = 0; i < 16; i++) {
      const z = i * 1.1 + 1.1 - ((t * 7) % 1.1),
        far = z + 0.42;
      if (z < 0.6) continue;
      const y0 = at(far),
        y1 = Math.min(1920, at(z)),
        w = (y) => (y - 1130) / 790;
      x.fillStyle = `rgba(255,240,200,${Math.min(0.95, 2.6 / z)})`;
      x.beginPath();
      x.moveTo(540 - 13 * w(y0), y0);
      x.lineTo(540 + 13 * w(y0), y0);
      x.lineTo(540 + 13 * w(y1), y1);
      x.lineTo(540 - 13 * w(y1), y1);
      x.fill();
      // cat's eyes along both edges
      for (const d of [-1, 1]) {
        const y = at(z),
          k = w(y);
        x.fillStyle = `rgba(255,${d > 0 ? 210 : 90},${d > 0 ? 120 : 70},${Math.min(1, 3 / z)})`;
        x.beginPath();
        x.ellipse(540 + d * 700 * k, y, 15 * k + 1, 9 * k + 1, 0, 0, 7);
        x.fill();
      }
    }
  },
  box: { x: 110, y: 270, w: 860, h: 620, pad: 56 },
  move: 'zoom',
  from: [0.5, 1.4],
  panel(x, a) {
    x.fillStyle = '#5b6273';
    x.fillRect(a.x + 120, a.y + a.h - 10, 26, 330);
    x.fillRect(a.x + a.w - 146, a.y + a.h - 10, 26, 330);
    x.fillStyle = '#0c6b46';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 40);
    x.fill();
    x.strokeStyle = '#e9f5ee';
    x.lineWidth = 9;
    x.beginPath();
    x.roundRect(a.x + 18, a.y + 18, a.w - 36, a.h - 36, 28);
    x.stroke();
  },
  skin: { font: 'RubikBold', ink: '#f1f8f3', hot: '#ffd24a', enter: 'cut', numberMax: 230 },
  words: { font: 'RubikBold', y: 1420, color: '#fff', hot: '#ffd24a', outline: '#0b0d18', outlineWidth: 18, max: 76 },
});
