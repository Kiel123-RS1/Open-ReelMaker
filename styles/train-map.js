// The reel is a journey: one coloured line grows station by station, and the train sits where the story is.
import { world } from './_world.js';
const LINES = ['#e4312b', '#1769b5', '#159a5b', '#f2a900', '#7a3e9d'];
const ROUTE = [
  [-40, 1290],
  [230, 1290],
  [370, 1150],
  [700, 1150],
  [860, 1310],
  [860, 1400],
  [1000, 1540],
  [1120, 1540],
];
const along = (d) => {
  const L = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]));
  let left = d * L.reduce((a, b) => a + b);
  const out = [ROUTE[0]];
  for (let i = 0; i < L.length; i++) {
    if (left <= L[i]) return [...out, ROUTE[i].map((v, k) => v + ((ROUTE[i + 1][k] - v) * left) / L[i])];
    left -= L[i];
    out.push(ROUTE[i + 1]);
  }
  return out;
};
export default world({
  name: 'train-map',
  title: 'Train map',
  about: 'A city train map. The line grows as the reel goes on, and the words sit on a station sign. Clear and calm.',
  goodFor: ['travel', 'how-to', 'plans', 'cities', 'commuting', 'timelines'],
  aka: ['train map', 'subway map', 'metro', 'mrt'],
  voiceStyle: 'newsreader',
  music: 'garage',
  sounds: { scene: 'bell', number: 'tick', item: 'tick', total: 'bell', yes: 'bell' },
  back(q, { W, H, line, dot }) {
    q.fillStyle = '#f6f3ea';
    q.fillRect(0, 0, W, H);
    q.lineCap = q.lineJoin = 'round';
    line(
      q,
      [
        [-40, 1720],
        [300, 1720],
        [520, 1500],
        [1120, 1500],
      ],
      '#cfe3ee',
      120,
    );
    line(
      q,
      [
        [180, -40],
        [180, 1000],
        [420, 1240],
        [420, 1960],
      ],
      '#1769b5',
      22,
    );
    line(
      q,
      [
        [-40, 1040],
        [560, 1040],
        [900, 1380],
        [900, 1960],
      ],
      '#159a5b',
      22,
    );
    line(
      q,
      [
        [1120, 1010],
        [980, 1150],
        [640, 1490],
        [640, 1960],
      ],
      '#f2a900',
      22,
    );
    for (const [a, b] of [
      [180, 900],
      [420, 1420],
      [420, 1620],
      [300, 1040],
      [520, 1040],
      [900, 1500],
      [900, 1700],
      [640, 1640],
      [640, 1800],
    ]) {
      dot(q, a, b, 20, '#1d1d1f');
      dot(q, a, b, 12, '#f6f3ea');
    }
  },
  live({ x, go, line, dot, t, s }) {
    x.lineCap = x.lineJoin = 'round';
    const at = along(Math.min(0.94, 0.12 + go * 0.8));
    line(x, ROUTE, 'rgba(228,49,43,.22)', 26);
    line(x, at, LINES[0], 26);
    for (const d of [0.1, 0.27, 0.43, 0.58, 0.74, 0.88]) {
      const p = along(d).at(-1);
      dot(x, ...p, 26, '#1d1d1f');
      dot(x, ...p, 16, '#fff');
    }
    const p = at.at(-1);
    if (Math.floor(t * 2) % 2 || !s.talking) dot(x, ...p, 52, 'rgba(228,49,43,.25)');
    dot(x, ...p, 34, '#fff');
    dot(x, ...p, 24, LINES[0]);
  },
  box: { x: 80, y: 250, w: 920, h: 720, pad: 60, top: 130 },
  move: 'cut',
  panel(x, a, { K, s, text }) {
    K.shadow(x, 'rgba(40,40,50,.25)', 30, 0, 12);
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, a.h, 28);
    x.fill();
    K.noShadow(x);
    x.fillStyle = LINES[s.i % 5];
    x.beginPath();
    x.roundRect(a.x, a.y, a.w, 88, [28, 28, 0, 0]);
    x.fill();
    text(`${s.i + 1}`, a.x + 60, a.y + 62, '52px "Archivo"', '#fff');
    text(s.i + 1 < s.scenes.length ? `Next: ${s.i + 2}` : 'Last stop', a.x + a.w - 50, a.y + 60, '40px "Inter"', '#fff', 'right');
  },
  skin: ({ s }) => ({
    font: 'RubikBold',
    ink: '#1d1d1f',
    hot: LINES[s.i % 5],
    align: 'left',
    enter: 'cut',
    max: 150,
    numberMax: 230,
    bullet: (q, n, cx, cy, r) => (
      (q.fillStyle = '#1d1d1f'),
      q.beginPath(),
      q.arc(cx, cy, r * 0.62, 0, 7),
      q.fill(),
      (q.fillStyle = '#fff'),
      q.beginPath(),
      q.arc(cx, cy, r * 0.36, 0, 7),
      q.fill()
    ),
  }),
  words: {
    font: 'RubikBold',
    y: 1690,
    w: 900,
    lines: 1,
    h: 90,
    max: 66,
    color: '#fff',
    hot: '#ffd447',
    back: (x, w, h) => (
      (x.fillStyle = '#1d1d1f'),
      x.beginPath(),
      x.roundRect(-w / 2 - 34, -h / 2 - 20, w + 68, h + 40, 20),
      x.fill()
    ),
  },
});
