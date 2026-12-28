// The grid, one typeface, one red, and scale. Each scene cuts to a different arrangement of the same few parts.
import { world } from './_world.js';
export default world({
  name: 'swiss',
  title: 'Grid poster',
  about: 'Clean poster design: one typeface, a strict grid, huge numbers and one strong colour. Modern and confident.',
  goodFor: ['business', 'design', 'tech', 'announcements', 'facts', 'brands'],
  aka: ['swiss', 'swiss design', 'grid', 'minimal', 'modernist'],
  voiceStyle: 'newsreader',
  music: 'garage',
  sounds: { scene: 'click', number: 'thud', item: 'tick', total: 'thud', yes: 'tick' },
  each: true,
  back(q, { W, H, s, text }) {
    const k = s.i % 4,
      red = '#ff3b1f';
    q.fillStyle = ['#f4f2ed', red, '#f4f2ed', '#111'][k];
    q.fillRect(0, 0, W, H);
    q.fillStyle = [red, '#f4f2ed', '#111', red][k];
    if (k === 0) (q.save(), q.translate(1080, 1500), q.rotate(-0.42), q.fillRect(-1500, 0, 2400, 210), q.restore());
    else if (k === 1) (q.beginPath(), q.arc(930, 1560, 420, 0, 7), q.fill());
    else if (k === 2) for (let i = 0; i < 9; i++) q.fillRect(70 + i * 107, 1180, 14 + i * 9, 640);
    else q.fillRect(0, 1240, 540, 680);
    text(
      s.i + 1,
      k === 3 ? 800 : k === 1 ? 900 : 60,
      k === 1 ? 1760 : 1780,
      '520px "Archivo"',
      ['#111', red, 'rgba(0,0,0,0)', '#f4f2ed'][k],
      k === 0 ? 'left' : 'center',
      q,
    );
  },
  box: { x: 80, y: 250, w: 920, h: 820 },
  skin: ({ s }) => ({
    font: 'Archivo',
    ink: ['#111', '#fff', '#111', '#f4f2ed'][s.i % 4],
    hot: ['#ff3b1f', '#111', '#ff3b1f', '#ff3b1f'][s.i % 4],
    align: 'left',
    enter: 'cut',
    leading: 0.96,
    max: 210,
    itemMax: 92,
    minorMax: 56,
    numberMax: 300,
    titleFont: 'Inter',
  }),
  over({ x, s, text }) {
    const c = ['#111', '#fff', '#111', '#f4f2ed'][s.i % 4];
    x.fillStyle = c;
    x.fillRect(80, 196, 920, 6);
    text(s.handle || '', 80, 176, '36px "Inter"', c);
    text(`${s.i + 1} of ${s.scenes.length}`, 1000, 176, '36px "Inter"', c, 'right');
  },
  words: ({ s }) => ({
    font: 'Archivo',
    y: 1140,
    w: 920,
    lines: 1,
    h: 100,
    max: 78,
    color: ['#f4f2ed', '#111', '#f4f2ed', '#111'][s.i % 4],
    hot: ['#ff7a5f', '#ff3b1f', '#ff7a5f', '#ff3b1f'][s.i % 4],
    back: (x, w, h) => (
      (x.fillStyle = ['#111', '#fff', '#111', '#f4f2ed'][s.i % 4]),
      x.fillRect(-w / 2 - 30, -h / 2 - 18, w + 60, h + 36)
    ),
  }),
});
