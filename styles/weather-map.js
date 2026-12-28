// The evening forecast: a big soft map, isobars crawling across it, and a presenter's panel that slides in.
import { world } from './_world.js';
export default world({
  name: 'weather-map',
  title: 'Weather map',
  about: 'A television weather map with drifting fronts, rain marks and a slide-in panel. Good for forecasts of any kind.',
  goodFor: ['news', 'predictions', 'plans', 'weather', 'money', 'comedy'],
  aka: ['weather map', 'forecast', 'weather report'],
  voiceStyle: 'newsreader',
  music: 'newsroom',
  back(q, { W, H, grad, r }) {
    q.fillStyle = grad(q, 0, 0, W, H, '#1d5f9e', '#0f3d70');
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#6fa75a';
    q.strokeStyle = '#d8efc4';
    q.lineWidth = 6;
    for (const [cx, cy, R] of [
      [330, 520, 250],
      [720, 1000, 230],
      [500, 1420, 300],
      [900, 640, 90],
      [260, 1040, 80],
      [880, 1500, 110],
    ]) {
      q.beginPath();
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * 6.283,
          d =
            R *
            (0.72 +
              0.45 * Math.abs(Math.sin(a * 2.5 + cx)) * (i % 26 ? 1 : 1) +
              (i % 26) * 0 +
              (r() - 0.5) * (i && i < 26 ? 0.2 : 0));
        q.lineTo(cx + Math.cos(a) * d * 0.8, cy + Math.sin(a) * d);
      }
      q.closePath();
      q.fill();
      q.stroke();
    }
  },
  live({ x, t, line, dot, K, s }) {
    x.save();
    x.translate(((t * 26) % 300) - 150, 0);
    for (let k = 0; k < 7; k++) {
      const pts = [];
      for (let y = -40; y < 1980; y += 60) pts.push([k * 230 - 200 + Math.sin(y / 260 + k * 0.5) * 120, y]);
      line(x, pts, 'rgba(255,255,255,.28)', 4);
      if (k === 3) {
        line(x, pts, '#2f7bff', 11);
        for (let i = 1; i < pts.length; i += 3) {
          x.fillStyle = '#2f7bff';
          x.beginPath();
          x.moveTo(pts[i][0], pts[i][1] - 26);
          x.lineTo(pts[i][0] + 40, pts[i][1]);
          x.lineTo(pts[i][0], pts[i][1] + 26);
          x.fill();
        }
      }
    }
    x.restore();
    for (const [i, [px, py, e]] of [
      [230, 1130, '☀️'],
      [840, 1080, '🌧️'],
      [520, 1240, '⛅'],
      [930, 1330, '⛈️'],
    ].entries()) {
      const p = s.keep('w' + e, () => K.pictogram(e, 150)),
        on = (Math.floor(t * 1.5) + i) % 4 === 0;
      dot(x, px, py, 96, 'rgba(255,255,255,.9)');
      x.drawImage(p, px - 75, py - 75 + (on ? -8 : 0));
    }
  },
  box: { x: 60, y: 250, w: 960, h: 700, pad: 56, top: 60 },
  move: 'left',
  panel(x, a, { K, grad }) {
    K.shadow(x, 'rgba(0,20,50,.5)', 40, 0, 14);
    x.fillStyle = grad(x, a.x, a.y, a.x + a.w, a.y, '#0a2c55', '#164f8d');
    x.fillRect(a.x, a.y, a.w, a.h);
    K.noShadow(x);
    x.fillStyle = '#ffcf33';
    x.fillRect(a.x, a.y, 16, a.h);
  },
  skin: {
    font: 'RubikBold',
    numberFont: 'Archivo',
    ink: '#fff',
    hot: '#ffcf33',
    align: 'left',
    enter: 'write',
    perBeat: 0.7,
    numberMax: 240,
  },
  words: {
    font: 'RubikBold',
    y: 1600,
    w: 940,
    lines: 1,
    h: 100,
    max: 74,
    color: '#0a2c55',
    hot: '#d2291f',
    back: (x, w, h) => (
      (x.fillStyle = '#fff'),
      x.fillRect(-540, -h / 2 - 30, 1080, h + 60),
      (x.fillStyle = '#ffcf33'),
      x.fillRect(-540, h / 2 + 30, 1080, 10)
    ),
  },
});
