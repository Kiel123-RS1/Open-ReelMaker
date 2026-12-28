// A clean data desk: bars that rise with the voice, a line that keeps climbing, and figures you can read at arm's length.
import { world } from './_world.js';
export default world({
  name: 'bar-chart',
  title: 'Data desk',
  about:
    'A tidy chart that grows as you talk, bar by bar, one column per scene. The bars show how far along the reel is, not real figures.',
  goodFor: ['money', 'business', 'facts', 'marketing', 'tech', 'news'],
  aka: ['chart', 'data', 'graph', 'infographic', 'statistics', 'bar chart'],
  voiceStyle: 'newsreader',
  music: 'garage',
  sounds: { scene: 'tick', number: 'pop', item: 'tick', total: 'bell', yes: 'tick' },
  back(q, { W, H, line }) {
    q.fillStyle = '#f5f7fa';
    q.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++)
      line(
        q,
        [
          [90, 1060 + i * 100],
          [990, 1060 + i * 100],
        ],
        i === 5 ? '#1c2838' : '#dbe2ea',
        i === 5 ? 6 : 3,
      );
  },
  live({ x, s, K, beat, dot, line, f, loud, text }) {
    const n = s.scenes.length,
      w = 900 / n,
      h = (i) => 110 + (i / Math.max(1, n - 1)) * 300 + K.rng('bar' + i)() * 60,
      pts = [];
    for (let i = 0; i < n; i++) {
      const on = i === s.i,
        up = i < s.i ? 1 : on ? (s.i ? beat([0.1, 0.45, 0.82, 1.06, 0.98, 1]) : 1) : 0.06,
        H = h(i) * up + (on ? loud * 26 : 0),
        px = 90 + i * w + w * 0.16;
      x.fillStyle = on ? '#ff5b3a' : i < s.i ? '#2c5bd6' : '#cbd5e1';
      x.beginPath();
      x.roundRect(px, 1557 - H, w * 0.68, H, [12, 12, 0, 0]);
      x.fill();
      text(i + 1, px + w * 0.34, 1606, '34px "Inter"', on ? '#ff5b3a' : '#64748b', 'center');
      if (i <= s.i) pts.push([px + w * 0.34, 1557 - H - 44]);
    }
    if (pts.length > 1) line(x, pts, '#1c2838', 7);
    for (const p of pts) (dot(x, ...p, 14, '#1c2838'), dot(x, ...p, 7, '#fff'));
  },
  box: { x: 90, y: 250, w: 900, h: 680 },
  skin: {
    font: 'RubikBold',
    numberFont: 'Archivo',
    ink: '#1c2838',
    hot: '#e6421f',
    number: '#e6421f',
    align: 'left',
    enter: 'write',
    perBeat: 0.8,
    max: 150,
    itemMax: 84,
    minorMax: 60,
    numberMax: 280,
  },
  words: {
    font: 'RubikBold',
    y: 1720,
    w: 960,
    lines: 1,
    h: 110,
    max: 80,
    color: '#fff',
    hot: '#ffb199',
    back: (x, w, h) => (
      (x.fillStyle = '#1c2838'),
      x.beginPath(),
      x.roundRect(-w / 2 - 36, -h / 2 - 22, w + 72, h + 44, 22),
      x.fill()
    ),
  },
});
