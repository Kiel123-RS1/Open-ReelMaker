// The back page of a school notebook. Ballpoint doodles draw themselves round the words while someone isn't listening.
import { world } from './_world.js';
const INK = '#2746a6';
// each doodle is a few strokes: lists of points on a 100 by 100 square
const D = [
  [
    [
      [50, 8],
      [61, 38],
      [94, 38],
      [67, 57],
      [78, 90],
      [50, 70],
      [22, 90],
      [33, 57],
      [6, 38],
      [39, 38],
      [50, 8],
    ],
  ],
  [
    [
      [50, 90],
      [14, 52],
      [10, 28],
      [28, 14],
      [50, 30],
      [72, 14],
      [90, 28],
      [86, 52],
      [50, 90],
    ],
  ],
  [
    [
      [30, 90],
      [30, 20],
      [84, 8],
      [84, 76],
    ],
    [
      [30, 38],
      [84, 26],
    ],
    [
      [30, 90],
      [14, 96],
      [10, 84],
      [22, 78],
      [30, 84],
    ],
    [
      [84, 76],
      [68, 82],
      [64, 70],
      [76, 64],
      [84, 70],
    ],
  ],
  [
    [
      [54, 4],
      [22, 54],
      [48, 54],
      [40, 96],
      [80, 40],
      [52, 40],
      [54, 4],
    ],
  ],
  [
    [
      [8, 70],
      [20, 48],
      [38, 52],
      [48, 30],
      [70, 34],
      [80, 54],
      [94, 58],
      [92, 74],
      [8, 70],
    ],
    [
      [26, 80],
      [20, 96],
    ],
    [
      [50, 80],
      [44, 96],
    ],
    [
      [74, 80],
      [68, 96],
    ],
  ],
  [
    [
      [10, 90],
      [10, 40],
      [50, 8],
      [90, 40],
      [90, 90],
      [10, 90],
    ],
    [
      [40, 90],
      [40, 60],
      [62, 60],
      [62, 90],
    ],
    [
      [20, 46],
      [34, 46],
      [34, 60],
      [20, 60],
      [20, 46],
    ],
  ],
  [
    [
      [8, 50],
      [30, 26],
      [66, 26],
      [84, 50],
      [66, 74],
      [30, 74],
      [8, 50],
    ],
    [
      [84, 50],
      [98, 32],
      [98, 68],
      [84, 50],
    ],
    [
      [28, 44],
      [31, 47],
    ],
    [
      [46, 38],
      [54, 50],
      [46, 62],
    ],
  ],
  [
    [
      [50, 50],
      [56, 44],
      [62, 52],
      [52, 64],
      [38, 56],
      [40, 34],
      [62, 28],
      [78, 48],
      [66, 78],
      [32, 80],
      [16, 52],
      [28, 18],
      [66, 8],
      [94, 34],
    ],
  ],
  [
    [
      [50, 24],
      [68, 32],
      [76, 50],
      [68, 68],
      [50, 76],
      [32, 68],
      [24, 50],
      [32, 32],
      [50, 24],
    ],
    [
      [50, 12],
      [50, 2],
    ],
    [
      [50, 88],
      [50, 98],
    ],
    [
      [12, 50],
      [2, 50],
    ],
    [
      [88, 50],
      [98, 50],
    ],
    [
      [24, 24],
      [16, 16],
    ],
    [
      [76, 76],
      [84, 84],
    ],
    [
      [24, 76],
      [16, 84],
    ],
    [
      [76, 24],
      [84, 16],
    ],
  ],
];
const PLACES = [
  [90, 1080, 210],
  [330, 1160, 170],
  [560, 1060, 200],
  [810, 1130, 190],
  [120, 1590, 190],
  [820, 1590, 180],
  [470, 1640, 170],
];
export default world({
  name: 'doodles',
  title: 'Notebook doodles',
  about:
    'Ballpoint doodles that draw themselves around handwriting on lined paper, like the back of a school notebook. Light and playful.',
  goodFor: ['students', 'ideas', 'comedy', 'education', 'mental breaks', 'stories'],
  aka: ['doodles', 'notebook', 'ballpoint', 'sketch notes'],
  voiceStyle: 'friend',
  music: 'toybox',
  step: 12,
  sounds: { scene: 'pen', number: 'pen', item: 'pen', total: 'pen', yes: 'pen', big: 'pen' },
  back(q, { W, H, line, dot }) {
    q.fillStyle = '#fbfbf6';
    q.fillRect(0, 0, W, H);
    for (let y = 150; y < H; y += 74)
      line(
        q,
        [
          [0, y],
          [W, y],
        ],
        '#c4d8ea',
        3,
      );
    line(
      q,
      [
        [96, 0],
        [96, H],
      ],
      '#f0a3a3',
      4,
    );
    for (const y of [240, 960, 1680]) dot(q, 44, y, 26, '#b9b6ac');
  },
  live({ x, s, K }) {
    const go = s.t * 95,
      n = Math.floor(s.frame / 5) % 3; // the line shivers between three tries
    x.lineCap = x.lineJoin = 'round';
    let left = s.i ? go : go + 60;
    PLACES.forEach(([a, y, z], i) => {
      const r = K.rng(`d${i}/${n}`);
      for (const stroke of D[(i + s.i * 4) % D.length]) {
        const m = Math.min(stroke.length - 1, left / 2.2);
        left -= stroke.length * 2.2;
        if (m <= 0) return;
        x.beginPath();
        for (let k = 0; k <= Math.ceil(m); k++) {
          const u = k <= m ? 1 : m - Math.floor(m),
            p = stroke[k],
            q = stroke[Math.max(0, k - 1)],
            X = q[0] + (p[0] - q[0]) * u,
            Y = q[1] + (p[1] - q[1]) * u;
          x.lineTo(a + (X / 100) * z + (r() - 0.5) * 5, y + (Y / 100) * z + (r() - 0.5) * 5);
        }
        x.strokeStyle = i % 3 === 1 ? '#c22f3b' : INK;
        x.lineWidth = 7;
        x.stroke();
      }
    });
  },
  box: { x: 140, y: 250, w: 850, h: 740 },
  skin: {
    font: 'GochiHand',
    bold: 0.022,
    ink: INK,
    hot: '#c22f3b',
    enter: 'write',
    perBeat: 0.9,
    align: 'left',
    max: 180,
    itemMax: 108,
    numberMax: 270,
  },
  words: {
    font: 'GochiHand',
    bold: 0.02,
    y: 1450,
    w: 900,
    lines: 1,
    h: 120,
    max: 104,
    color: INK,
    hot: '#c22f3b',
    back: (x, w, h) => ((x.fillStyle = 'rgba(255,240,130,.8)'), x.fillRect(-w / 2 - 26, -h / 2 + 2, w + 52, h - 4)),
  },
});
