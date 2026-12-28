// City lights gone soft through wet glass. Drops gather, get heavy and run, and leave a clear track behind them.
import { world } from './_world.js';
const L = ['255,120,80', '255,200,90', '90,170,255', '255,90,140', '120,230,190'];
export default world({
  name: 'rainy-window',
  title: 'Rain on glass',
  about: 'Blurred city lights through a wet window, with drops that gather and run. Slow and intimate, for late thoughts.',
  goodFor: ['reflections', 'relationships', 'music', 'mental breaks', 'stories', 'sleep'],
  aka: ['rain', 'rainy window', 'bokeh', 'rain on glass', 'lofi'],
  voiceStyle: 'late-night',
  music: 'tape',
  sounds: { scene: 'none', number: 'none', item: 'none', total: 'none', yes: 'none' },
  back(q, { W, H, grad, r, glow }) {
    q.fillStyle = grad(q, 0, 0, 0, H, '#0f1830', '#1d2747', '#12142b');
    q.fillRect(0, 0, W, H);
    q.globalCompositeOperation = 'screen';
    for (let i = 0; i < 46; i++) {
      const a = r() * W,
        y = 700 + r() * 1200,
        R = 40 + r() * 90,
        c = L[Math.floor(r() * 5)];
      q.fillStyle = `rgba(${c},${0.1 + r() * 0.2})`;
      q.beginPath();
      q.arc(a, y, R, 0, 7);
      q.fill();
      if (i % 3 === 0) glow(q, a, y, R * 2.2, c, 0.16);
    }
  },
  live({ x, t, r, art, K, s }) {
    const drop = art('drop', 60, 80, (q) => {
      const g = q.createLinearGradient(0, 0, 0, 80);
      g.addColorStop(0, 'rgba(10,16,40,.55)');
      g.addColorStop(0.55, 'rgba(120,150,210,.3)');
      g.addColorStop(1, 'rgba(255,240,220,.85)');
      q.fillStyle = g;
      q.beginPath();
      q.moveTo(30, 4);
      q.bezierCurveTo(48, 30, 56, 42, 54, 54);
      q.arc(30, 54, 24, 0, Math.PI);
      q.bezierCurveTo(4, 42, 12, 30, 30, 4);
      q.fill();
      q.fillStyle = 'rgba(255,255,255,.9)';
      q.beginPath();
      q.ellipse(22, 44, 5, 9, 0.4, 0, 7);
      q.fill();
    });
    x.drawImage(
      s.keep('still', () => {
        const c = K.make(1080, 1920),
          q = c.getContext('2d'),
          g = K.rng('still');
        for (let i = 0; i < 520; i++) {
          const z = 5 + g() ** 3 * 26;
          q.globalAlpha = 0.75;
          q.drawImage(drop, g() * 1080, g() * 1920, z, z * 1.2);
        }
        return c;
      }),
      0,
      0,
    );
    // the heavy ones: wait, then run in fits and starts
    for (let i = 0; i < 16; i++) {
      const a = 40 + r() * 1000,
        wait = r() * 6,
        len = 5 + r() * 4,
        u = ((t + wait) % len) / len,
        z = 26 + r() * 22,
        go = u < 0.35 ? 0 : (u - 0.35) / 0.65,
        stick = go + Math.sin(go * 26) * 0.018,
        y0 = r() * 500 - 60,
        y = y0 + stick * 1900,
        wob = Math.sin(go * 14 + i) * 9;
      if (go > 0) {
        const g = x.createLinearGradient(0, y - 420, 0, y);
        g.addColorStop(0, 'rgba(160,185,235,0)');
        g.addColorStop(1, 'rgba(170,195,240,.3)');
        x.fillStyle = g;
        x.fillRect(a + wob - z * 0.16, y - 420, z * 0.36, 430);
      }
      x.drawImage(drop, a + wob - z / 2, y, z, z * 1.4);
    }
  },
  box: { x: 110, y: 270, w: 860, h: 760 },
  skin: {
    font: 'Gloock',
    ink: '#fbf4e6',
    hot: '#ffc98a',
    enter: 'write',
    perBeat: 0.35,
    max: 150,
    itemMax: 82,
    numberMax: 250,
    paper: (x) => ((x.shadowColor = 'rgba(8,10,28,.95)'), (x.shadowBlur = 34)),
  },
  words: { font: 'Gloock', y: 1450, w: 900, max: 82, color: '#fbf4e6', hot: '#ffc98a', glow: 'rgba(8,10,28,1)' },
});
