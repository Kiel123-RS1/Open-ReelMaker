// Where story scenes happen. A place is a few layers, back to front. Layers further away move less
// when the camera moves. Each layer is drawn once and kept; `live` draws what moves in it, every frame.
import { oval, box, tint } from './pens.js';
import { rng } from './maths.js';

// Light through the day: sky from top to bottom, the lamp or sun colour, and how the whole picture is tinted.
export const TIMES = {
  morning: { sky: ['#8fd0d6', '#fbe3b0'], light: '#ffe2a0', mul: ['#fff6e4', '#ffe9cf'], glow: 0.36 },
  day: { sky: ['#5fb7cf', '#d9f0e4'], light: '#fff2cc', mul: ['#ffffff', '#fdf3e4'], glow: 0.2 },
  sunset: { sky: ['#d4577a', '#ffb25c'], light: '#ffb45c', mul: ['#ffe6d2', '#f0bfb0'], glow: 0.42 },
  night: { sky: ['#1b2450', '#46508a'], light: '#ffc870', mul: ['#7d84c0', '#6d68a6'], glow: 0.95 },
};
const sun = (pen, x, y, r, time) => pen.shape(oval(x, y, r), time === 'night' ? '#f4ead0' : '#ffd97a', { line: 0, glow: true });
const cloud = (pen, x, y, k, c = '#fff4de') =>
  pen.shape(
    [
      [x - 130 * k, y + 28 * k],
      [x - 104 * k, y - 22 * k],
      [x - 48 * k, y - 34 * k],
      [x, y - 74 * k],
      [x + 58 * k, y - 38 * k],
      [x + 116 * k, y - 22 * k],
      [x + 138 * k, y + 28 * k],
      [x, y + 38 * k],
    ],
    c,
    { line: 0 },
  );
const wire = (pen, x0, y0, x1, y1, sag) =>
  pen.stroke(
    [
      [x0, y0],
      [(x0 + x1) / 2, (y0 + y1) / 2 + sag],
      [x1, y1],
    ],
    '#3a2f45',
    5,
    { solid: true },
  );
function house(pen, x, y, w, h, c, time, r) {
  pen.shape(box(x, y - h, w, h, 4), c, { smooth: false });
  pen.shape(
    [
      [x - 26, y - h],
      [x + w * 0.5, y - h - 74],
      [x + w + 26, y - h],
      [x + w + 20, y - h + 20],
      [x - 20, y - h + 20],
    ],
    tint(c.length === 7 ? c : '#a0604a', -0.35).replace('rgb', 'rgb') && '#94523f',
    { smooth: false },
  );
  const lit = time === 'night' || time === 'sunset';
  for (let i = 0; i < 2; i++)
    pen.shape(box(x + w * (0.14 + i * 0.44), y - h * 0.72, w * 0.28, h * 0.3, 5), lit && r() > 0.3 ? '#ffd27a' : '#4d6d7d', {
      smooth: false,
      line: 6,
      glow: lit,
      flat: false,
    });
}
const bulb = (pen, x, y0, y1) => {
  pen.stroke(
    [
      [x, y0],
      [x, y1 - 40],
    ],
    '#3a2f45',
    6,
    { solid: true },
  );
  pen.shape(
    [
      [x - 78, y1],
      [x - 34, y1 - 52],
      [x + 34, y1 - 52],
      [x + 78, y1],
    ],
    '#c4553f',
    { smooth: false },
  );
  pen.shape(oval(x, y1 + 8, 24, 20), '#ffe6a8', { line: 5, glow: true });
};
const leaf = (pen, x, y, a, l, c) => {
  const u = Math.cos(a),
    v = Math.sin(a);
  pen.shape(
    [
      [x, y],
      [x + u * l * 0.5 - v * l * 0.16, y + v * l * 0.5 + u * l * 0.16],
      [x + u * l, y + v * l],
      [x + u * l * 0.5 + v * l * 0.16, y + v * l * 0.5 - u * l * 0.16],
    ],
    c,
    { line: 5 },
  );
};
const W = 1500,
  L = -210; // every layer is drawn from L to L + W so the camera has room

/* place: { about, floor, seat, spots, layers: [{ depth, draw(pen, e) }], live: [{ depth, over, draw(pen, e) }], inside, lamp: [x, y, r] }
   e: { time, t, weather, wind, r, x (the canvas) } */
export const places = {
  jeep: {
    about: 'inside a jeepney, on the long bench, with the street going by',
    floor: 1560,
    seat: 200,
    spots: [330, 640, 965],
    inside: true,
    rides: true,
    lamp: [540, 380, 620],
    layers: [
      {
        depth: 0.35,
        draw(pen, e) {
          e.sky();
        },
      },
      {
        depth: 1,
        draw(pen) {
          // the wall with three open windows cut into it
          const wall = '#c9473f',
            X = [-150, 215, 580, 945];
          pen.shape(box(L, 90, W, 330), '#f0dcb0', { smooth: false });
          for (let i = 0; i < 12; i++)
            pen.shape(box(L + i * 126, 330, 126, 64), i % 2 ? '#2f8a86' : '#f2b13c', { smooth: false, line: 5 });
          pen.shape(box(L, 394, W, 48), wall, { smooth: false });
          pen.shape(box(L, 930, W, 640), wall, { smooth: false });
          pen.shape(box(L, 930, W, 46, 0), '#f0dcb0', { smooth: false });
          for (const q of X) pen.shape(box(q, 430, 58, 510), wall, { smooth: false });
          for (let i = 0; i < 9; i++)
            pen.shape(
              [
                [L + i * 170 + 30, 1000],
                [L + i * 170 + 83, 1056],
                [L + i * 170 + 30, 1112],
                [L + i * 170 - 23, 1056],
              ],
              i % 2 ? '#f2b13c' : '#2f8a86',
              { smooth: false, line: 5 },
            );
          pen.shape(box(L, 1130, W, 190, 40), '#5b3a5e');
          for (let i = 0; i < 7; i++)
            pen.stroke(
              [
                [L + 110 + i * 215, 1142],
                [L + 110 + i * 215, 1306],
              ],
              '#3f2645',
              7,
            );
          pen.shape(box(L, 1300, W, 92, 34), '#77507a');
          pen.shape(box(L, 1386, W, 640), '#8f7d74', { smooth: false });
          for (let i = 0; i < 6; i++)
            pen.stroke(
              [
                [L, 1640 + i * 52],
                [L + W, 1640 + i * 52],
              ],
              '#73645e',
              6,
            );
          pen.stroke(
            [
              [L, 262],
              [L + W, 262],
            ],
            '#e8e2d4',
            22,
            { solid: true },
          );
          pen.stroke(
            [
              [L, 255],
              [L + W, 255],
            ],
            '#ffffff',
            5,
          );
        },
      },
    ],
    live: [
      {
        depth: 0.55,
        under: 1,
        draw(pen, e) {
          street(pen, e, e.t * (e.moving === false ? 0 : 470), 938);
        },
      },
      {
        depth: 1,
        draw(pen, e) {
          // straps and tassels lag behind every bump
          for (let i = 0; i < 6; i++) {
            const a = Math.sin(e.t * 5.2 + i * 0.7) * 0.1 + Math.sin(e.t * 2.1) * 0.06,
              x = -90 + i * 240,
              u = Math.sin(a) * 120,
              v = 262 + Math.cos(a) * 120;
            pen.stroke(
              [
                [x, 262],
                [x + u, v],
              ],
              '#4a3140',
              13,
              { solid: true },
            );
            pen.stroke([...oval(x + u * 1.24, v + 32, 30, 34, 0, 12), [x + u * 1.24 + 30, v + 32]], '#4a3140', 11, {
              solid: true,
            });
          }
        },
      },
    ],
  },
  driver: {
    about: 'the front of a jeepney, behind the wheel',
    floor: 1720,
    seat: 330,
    spots: [470, 620, 200],
    inside: true,
    rides: true,
    lamp: [540, 420, 560],
    layers: [
      {
        depth: 0.35,
        draw(pen, e) {
          e.sky();
        },
      },
      {
        depth: 1,
        draw(pen, e) {
          // we look back past the driver: two long benches, and the open back door with the road running away
          e.hole(pen, '#c9473f', [350, 640, 390, 330]);
          pen.shape(box(L, 60, W, 330), '#f0dcb0', { smooth: false });
          for (const d of [-1, 1]) {
            for (const [a, b, h] of [
              [330, 560, 400],
              [250, 180, 300],
            ])
              pen.shape(
                [
                  [545 + d * b, 560 + (a - 250) * 0.4],
                  [545 + d * (b + a * 0.36), 540 + (a - 250) * -0.4],
                  [545 + d * (b + a * 0.36), 540 + h * 1.1],
                  [545 + d * b, 560 + h * 0.86],
                ],
                '#a8c9cf',
                { smooth: false },
              );
            pen.shape(
              [
                [545 + d * 210, 930],
                [545 + d * 900, 1010],
                [545 + d * 900, 1330],
                [545 + d * 190, 1040],
              ],
              '#77507a',
              { smooth: false },
            );
          }
          for (let i = 0; i < 12; i++)
            pen.shape(box(L + i * 126, 360, 126, 60), i % 2 ? '#f2b13c' : '#2f8a86', { smooth: false, line: 5 });
          pen.stroke(
            [
              [410, 440],
              [120, 380],
            ],
            '#e8e2d4',
            16,
            { solid: true },
          );
          pen.stroke(
            [
              [680, 440],
              [970, 380],
            ],
            '#e8e2d4',
            16,
            { solid: true },
          );
          pen.shape(box(L, 1130, W, 900), '#8c2f38', { smooth: false });
          pen.shape(box(300, 1040, 490, 640, 80), '#5b3a5e');
          pen.shape(box(250, 1390, 590, 200, 70), '#77507a');
        },
      },
    ],
    live: [
      {
        depth: 0.8,
        under: 1,
        draw(pen, e) {
          // the road and the houses shrink away behind
          const go = e.moving === false ? 0 : e.t * 0.55,
            c = e.time === 'night' ? '#39406e' : e.time === 'sunset' ? '#b05a74' : '#8fb8b4';
          pen.shape(
            [
              [520, 800],
              [570, 800],
              [900, 1080],
              [190, 1080],
            ],
            '#8d7f86',
            { smooth: false },
          );
          for (let i = 0; i < 5; i++) {
            const q = 1 - ((go + i / 5) % 1), // 1 near, 0 far
              z = 0.08 + q * q * 1.1;
            for (const d of [-1, 1])
              pen.shape(box(545 + d * (70 + 330 * z) - 110 * z, 800 - 210 * z, 220 * z, 290 * z), i % 2 ? c : '#d8a878', {
                smooth: false,
                line: 2 + 4 * z,
              });
            pen.shape(box(545 - 9 * z, 800 + 230 * z, 18 * z, 60 * z), '#f0e6cf', { smooth: false, line: 0 });
          }
        },
      },
      {
        depth: 1.12,
        over: true,
        draw(pen, e) {
          // the dashboard and the wheel, between us and the driver. His hands sit on the rim.
          const a = Math.sin(e.t * 1.7) * 0.05;
          const rim = [];
          for (let i = 0; i <= 18; i++) {
            const q = Math.PI * 0.86 + (i / 18) * Math.PI * 1.28 + a;
            rim.push([545 + Math.cos(q) * 146, 1478 + Math.sin(q) * 128]);
          }
          pen.stroke(rim, '#2a212b', 28, { solid: true });
          for (const q of [-2.6, -0.54, 1.57])
            pen.stroke(
              [
                [545, 1490],
                [545 + Math.cos(q + a) * 140, 1478 + Math.sin(q + a) * 122],
              ],
              '#2a212b',
              18,
              { solid: true },
            );
          pen.shape(oval(545, 1490, 40, 34), '#4d3a45');
          pen.shape(box(L, 1545, W, 560, 30), '#4d3a45');
          pen.shape(box(L, 1545, W, 40, 0), '#6a5160', { smooth: false });
          pen.shape(box(800, 1485, 190, 66, 12), '#8a5136', { smooth: false });
          for (const q of [835, 882, 928]) pen.shape(oval(q, 1489, 20, 13, 0, 12), '#f2c04a', { line: 5 });
        },
      },
    ],
  },

  shore: {
    about: 'a pier by the sea, with a ship far out',
    floor: 1560,
    seat: 120,
    spots: [360, 700, 880],
    layers: [
      {
        depth: 0.25,
        draw(pen, e) {
          e.sky();
          sun(pen, 760, 620, 120, e.time);
          cloud(pen, 240, 420, 1.1, '#ffe6cf');
          cloud(pen, 960, 300, 0.8, '#ffe6cf');
        },
      },
    ],
    live: [
      {
        depth: 0.4,
        under: 1,
        draw(pen, e) {
          const x = 300 + e.t * 16,
            y = 846 + Math.sin(e.t * 1.2) * 5;
          for (let i = 0; i < 4; i++) {
            const q = (e.t * 0.24 + i / 4) % 1;
            pen.shape(oval(x + 118 - q * 150, y - 190 - q * 150, 22 + q * 44, 18 + q * 32, 0, 12), '#e9d8d0', {
              line: 0,
              flat: pen.look === 'shadow',
            });
          }
          pen.shape(
            [
              [x - 170, y - 60],
              [x + 210, y - 60],
              [x + 170, y + 40],
              [x - 130, y + 40],
            ],
            '#b8434a',
            { smooth: false },
          );
          pen.shape(box(x - 110, y - 130, 190, 74), '#f3ead6', { smooth: false });
          pen.shape(box(x + 90, y - 180, 46, 124), '#e0a23a', { smooth: false });
          for (let i = 0; i < 4; i++) pen.mark(oval(x - 84 + i * 46, y - 94, 10, 10, 0, 10), '#46657a');
        },
      },
      {
        depth: 0.62,
        under: 1,
        draw(pen, e) {
          const c =
            e.time === 'night'
              ? ['#39527f', '#2f4470', '#263a62']
              : e.time === 'sunset'
                ? ['#c2667a', '#9a4f74', '#75406b']
                : ['#4fa9b4', '#3b929f', '#2e7b8b'];
          c.forEach((q, j) => {
            const y = 880 + j * 130,
              pts = [];
            for (let i = 0; i <= 30; i++)
              pts.push([L + (i * W) / 30, y + Math.sin(i * 0.9 + e.t * (1.5 - j * 0.2) + j * 2) * (9 + j * 6)]);
            pen.shape([...pts, [L + W, 1500], [L, 1500]], q, { line: 5 });
            for (let i = 0; i < 5; i++) {
              const u = L + ((i * 330 + j * 140 + e.t * 26 * (j + 1)) % W);
              pen.stroke(
                [
                  [u, y + 56],
                  [u + 46, y + 48],
                  [u + 92, y + 56],
                ],
                '#ffe9c8',
                6,
              );
            }
          });
        },
      },
      {
        depth: 1,
        under: 1,
        draw(pen) {
          pen.shape(box(L, 1430, W, 560), '#a9744e', { smooth: false });
          for (let i = 0; i < 10; i++)
            pen.stroke(
              [
                [L + i * 155, 1436],
                [L + i * 155 - 60, 1990],
              ],
              '#7d5136',
              8,
            );
          for (const q of [70, 1010]) {
            pen.shape(box(q - 34, 1190, 68, 330, 20), '#7d5136');
            pen.shape(box(q - 44, 1180, 88, 44, 18), '#94643f');
          }
          pen.stroke(
            [
              [70, 1246],
              [540, 1330],
              [1010, 1246],
            ],
            '#e3cfa4',
            15,
            { solid: true },
          );
        },
      },
    ],
  },
  kitchen: {
    about: 'a small home kitchen with a stove, a table and a window',
    floor: 1560,
    seat: 215,
    spots: [320, 720, 900],
    inside: true,
    lamp: [560, 560, 640],
    layers: [
      {
        depth: 0.4,
        draw(pen, e) {
          e.sky();
          house(pen, 660, 900, 260, 210, '#5d8f8a', e.time, e.r);
        },
      },
      {
        depth: 0.86,
        draw(pen, e) {
          const wall = '#e4bd7c';
          e.hole(pen, wall, [650, 560, 300, 330]);
          for (let j = 0; j < 4; j++)
            for (let i = 0; i < 13; i++)
              if ((i + j) % 2) pen.shape(box(L + i * 118, 960 + j * 92, 118, 92), '#cf9a5c', { smooth: false, line: 0 });
          pen.shape(box(632, 540, 336, 34, 6), '#8a5136', { smooth: false });
          pen.shape(box(620, 890, 360, 40, 8), '#8a5136', { smooth: false });
          pen.stroke(
            [
              [800, 570],
              [800, 892],
            ],
            '#8a5136',
            13,
            { solid: true },
          );
          pen.shape(box(90, 620, 380, 34, 6), '#8a5136', { smooth: false });
          [
            ['#c4553f', 74, 96],
            ['#3f8f88', 60, 70],
            ['#f2e4c4', 82, 84],
            ['#d9a02f', 56, 108],
          ].reduce((x, [c, w, h]) => (pen.shape(box(x, 620 - h, w, h, 14), c), x + w + 14), 104);
          pen.shape(box(L, 1330, W, 700), '#b06a4c', { smooth: false });
          pen.shape(box(-60, 1170, 520, 420, 12), '#5d8f8a', { smooth: false });
          pen.shape(box(-80, 1130, 560, 52, 10), '#f2e4c4', { smooth: false });
          for (const q of [40, 210]) pen.shape(box(q, 1230, 140, 260, 10), '#4c7c78', { smooth: false, line: 6 });
          pen.shape(box(150, 1100, 200, 36, 10), '#46343f');
          pen.shape(box(168, 980, 166, 122, 26), '#a9b4b8');
          pen.shape(box(154, 966, 194, 28, 12), '#7d888e');
        },
      },
      {
        depth: 0.86,
        draw(pen) {
          bulb(pen, 560, 0, 430);
        },
      },
    ],
    live: [
      {
        depth: 0.86,
        draw(pen, e) {
          steam(pen, e, 250, 960);
          curtain(pen, e, 640, 560, 330, '#c4553f');
        },
      },
      {
        depth: 1.1,
        over: true,
        draw(pen) {
          pen.shape(box(430, 1420, 900, 50, 14), '#8a5136', { smooth: false });
          pen.shape(box(470, 1466, 56, 560), '#754230', { smooth: false });
          pen.shape(
            [
              [760, 1420],
              [778, 1370],
              [902, 1370],
              [920, 1420],
            ],
            '#f2e4c4',
          );
        },
      },
    ],
  },
  bedroom: {
    about: 'a small bedroom with a bed, a desk lamp and the moon outside',
    floor: 1560,
    seat: 215,
    spots: [470, 800, 260],
    inside: true,
    lamp: [250, 900, 560],
    layers: [
      {
        depth: 0.35,
        draw(pen, e) {
          e.sky();
          if (e.time === 'night') sun(pen, 730, 520, 62, 'night');
          else sun(pen, 730, 480, 80, e.time);
        },
      },
      {
        depth: 0.86,
        draw(pen, e) {
          e.hole(pen, '#5b7fa0', [560, 380, 360, 420]);
          pen.shape(box(540, 356, 400, 36, 8), '#d9b98a', { smooth: false });
          pen.shape(box(530, 796, 420, 42, 8), '#d9b98a', { smooth: false });
          pen.stroke(
            [
              [740, 390],
              [740, 800],
            ],
            '#d9b98a',
            14,
            { solid: true },
          );
          pen.stroke(
            [
              [560, 590],
              [920, 590],
            ],
            '#d9b98a',
            14,
            { solid: true },
          );
          for (const [a, b, c] of [
            [90, 420, '#e8c06a'],
            [250, 480, '#c4553f'],
            [120, 620, '#f2e4c4'],
          ])
            pen.shape(box(a, b, 118, 142, 4), c, { smooth: false, line: 6 });
          pen.shape(box(L, 1360, W, 640), '#9a6a50', { smooth: false });
          for (let i = 0; i < 9; i++)
            pen.stroke(
              [
                [L + i * 178, 1366],
                [L + i * 178 - 50, 1990],
              ],
              '#7f543f',
              6,
            );
          pen.shape(box(150, 1040, 240, 30, 8), '#8a5136', { smooth: false });
          pen.shape(box(176, 1066, 188, 320, 6), '#a26544', { smooth: false });
        },
      },
      {
        depth: 0.94,
        draw(pen) {
          pen.shape(box(330, 1080, 60, 420, 20), '#754230');
          pen.shape(box(350, 1270, 1000, 200, 40), '#f2e4c4');
          pen.shape(
            [
              [560, 1262],
              [900, 1240],
              [1350, 1262],
              [1350, 1480],
              [560, 1480],
              [530, 1370],
            ],
            '#c4553f',
          );
          for (let i = 0; i < 4; i++)
            pen.stroke(
              [
                [640 + i * 170, 1262],
                [630 + i * 170, 1470],
              ],
              '#e8a25c',
              14,
            );
          pen.shape(box(370, 1210, 210, 104, 44), '#fff3dc');
          pen.shape(box(330, 1460, 1020, 60, 10), '#754230', { smooth: false });
          pen.shape(
            [
              [214, 930],
              [286, 930],
              [320, 1000],
              [180, 1000],
            ],
            '#e8c06a',
            { smooth: false, glow: true },
          );
          pen.stroke(
            [
              [250, 1000],
              [250, 1040],
            ],
            '#46343f',
            12,
            { solid: true },
          );
        },
      },
    ],
    live: [
      {
        depth: 0.86,
        draw(pen, e) {
          curtain(pen, e, 540, 390, 400, '#e8a25c');
        },
      },
    ],
  },
  classroom: {
    about: 'a classroom with a green board and rows of desks',
    floor: 1540,
    seat: 200,
    spots: [340, 740, 540],
    inside: true,
    lamp: [980, 640, 640],
    layers: [
      {
        depth: 0.86,
        draw(pen, e) {
          pen.shape(box(L, 0, W, 1400), '#efd9a6', { smooth: false });
          pen.shape(box(L, 1010, W, 400), '#6fa58c', { smooth: false });
          pen.shape(box(60, 430, 720, 470, 10), '#8a5136', { smooth: false });
          pen.shape(box(90, 458, 660, 414, 6), '#2f6a56', { smooth: false });
          for (const [y, w] of [
            [540, 360],
            [610, 470],
            [680, 280],
          ])
            pen.stroke(
              [
                [140, y],
                [140 + w * 0.5, y - 5],
                [140 + w, y],
              ],
              '#dfeadf',
              9,
            );
          pen.stroke([...oval(620, 740, 62, 62, 0, 14), [682, 740]], '#f2c65c', 8);
          pen.shape(box(880, 420, 330, 480, 8), e.time === 'night' ? '#2a3563' : '#bfe3dd', { smooth: false, glow: true });
          pen.stroke(
            [
              [1045, 420],
              [1045, 900],
            ],
            '#8a5136',
            14,
            { solid: true },
          );
          pen.shape(oval(430, 300, 74), '#fff3dc');
          pen.shape(box(L, 1380, W, 640), '#b98a5e', { smooth: false });
        },
      },
      {
        depth: 0.94,
        draw(pen) {
          for (const q of [-120, 250, 620, 990]) {
            pen.shape(box(q, 1200, 270, 34, 8), '#c98b52', { smooth: false });
            pen.shape(box(q + 24, 1232, 222, 90, 6), '#a86d3f', { smooth: false });
            pen.stroke(
              [
                [q + 40, 1322],
                [q + 26, 1480],
              ],
              '#46343f',
              13,
              { solid: true },
            );
            pen.stroke(
              [
                [q + 230, 1322],
                [q + 244, 1480],
              ],
              '#46343f',
              13,
              { solid: true },
            );
          }
        },
      },
    ],
    live: [
      {
        depth: 0.86,
        draw(pen, e) {
          const a = Math.floor(e.t) * 0.1047,
            u = 430,
            v = 300;
          pen.stroke(
            [
              [u, v],
              [u + Math.sin(2.2 + e.t * 0.01) * 34, v - Math.cos(2.2 + e.t * 0.01) * 34],
            ],
            '#3a2f45',
            10,
            { solid: pen.look !== 'shadow' },
          );
          pen.stroke(
            [
              [u, v],
              [u + Math.sin(a) * 52, v - Math.cos(a) * 52],
            ],
            '#c4553f',
            6,
            { solid: pen.look !== 'shadow' },
          );
        },
      },
      {
        depth: 1.12,
        over: true,
        draw(pen) {
          pen.shape(box(L, 1640, 620, 44, 10), '#c98b52', { smooth: false });
          pen.shape(box(L, 1680, 590, 320, 6), '#a86d3f', { smooth: false });
          pen.shape(box(250, 1602, 120, 40, 6), '#c4553f', { smooth: false });
        },
      },
    ],
  },
  street: {
    about: 'a neighbourhood street with houses, wires and a lamp post',
    floor: 1540,
    seat: 150,
    spots: [380, 720, 560],
    lamp: [890, 560, 720],
    layers: [
      {
        depth: 0.2,
        draw(pen, e) {
          e.sky();
          if (e.time !== 'day') sun(pen, 240, 470, 76, e.time);
          cloud(pen, 700, 330, 1, e.time === 'night' ? '#56609a' : '#fff1da');
        },
      },
      {
        depth: 0.5,
        draw(pen, e) {
          const r = rng('roofs');
          [
            ['#6f9a8c', 250, 330],
            ['#c98b6a', 220, 260],
            ['#8a7fae', 270, 380],
            ['#d9b066', 240, 300],
            ['#7fa0b0', 260, 350],
            ['#c9786a', 240, 280],
          ].reduce((x, [c, w, h]) => (house(pen, x, 1210, w, h, c, e.time, r), x + w + 6), L);
        },
      },
      {
        depth: 0.86,
        draw(pen) {
          pen.shape(box(L, 1200, W, 130), '#b9aa94', { smooth: false });
          for (let i = 0; i < 9; i++)
            pen.shape(box(L + i * 172, 1090, 172, 130), i % 2 ? '#cfc0a8' : '#c4b49b', { smooth: false, line: 6 });
          pen.shape(box(L, 1326, W, 700), '#6d6472', { smooth: false });
          pen.shape(box(L, 1320, W, 42), '#d9ccb4', { smooth: false });
          for (let i = 0; i < 5; i++) pen.shape(box(L + i * 330, 1700, 180, 26, 4), '#e9dcc0', { smooth: false, line: 0 });
          pen.shape(box(872, 420, 34, 930, 8), '#4a3f4d', { smooth: false });
          pen.stroke(
            [
              [888, 440],
              [820, 400],
              [740, 420],
            ],
            '#4a3f4d',
            18,
            { solid: true },
          );
          pen.shape(
            [
              [700, 424],
              [780, 424],
              [800, 466],
              [680, 466],
            ],
            '#4a3f4d',
            { smooth: false },
          );
          pen.shape(oval(740, 472, 34, 17), '#ffe6a8', { line: 4, glow: true });
          for (const y of [500, 540, 590]) wire(pen, L, y - 60, 888, y, 70);
          for (const y of [500, 540, 590]) wire(pen, 888, y, L + W, y - 40, 44);
        },
      },
    ],
    live: [
      {
        depth: 0.86,
        draw(pen, e) {
          for (let i = 0; i < 3; i++) leafFall(pen, e, i);
        },
      },
    ],
  },
  store: {
    about: 'a little neighbourhood store with a window, hanging packets and a bench',
    floor: 1560,
    seat: 190,
    spots: [300, 690, 880],
    lamp: [560, 640, 560],
    layers: [
      {
        depth: 0.3,
        draw(pen, e) {
          e.sky();
          cloud(pen, 260, 300, 0.9);
        },
      },
      {
        depth: 0.9,
        draw(pen, e) {
          pen.shape(box(-40, 480, 1160, 900), '#4f9a94', { smooth: false });
          for (let i = 0; i < 9; i++)
            pen.stroke(
              [
                [60 + i * 128, 500],
                [60 + i * 128, 1370],
              ],
              '#3f817c',
              6,
            );
          pen.shape(
            [
              [-110, 500],
              [1190, 500],
              [1120, 360],
              [-40, 360],
            ],
            '#b7b2ad',
            { smooth: false },
          );
          for (let i = 0; i < 11; i++)
            pen.stroke(
              [
                [-60 + i * 116, 366],
                [-90 + i * 122, 496],
              ],
              '#8d8884',
              7,
            );
          pen.shape(box(250, 540, 620, 92, 12), '#f2e4c4', { smooth: false });
          for (const [a, w] of [
            [300, 120],
            [440, 170],
            [630, 90],
            [740, 90],
          ])
            pen.stroke(
              [
                [a, 588],
                [a + w, 588],
              ],
              '#c4553f',
              26,
            );
          pen.shape(box(210, 670, 700, 420, 6), e.time === 'night' ? '#ffcf7a' : '#5a4250', { smooth: false, glow: true });
          const r = rng('shop');
          for (let j = 0; j < 2; j++)
            for (let i = 0; i < 7; i++)
              pen.shape(
                box(236 + i * 94, 850 + j * 126 - r() * 26, 66, 84, 10),
                ['#c4553f', '#d9a02f', '#3f8f88', '#f2e4c4', '#7c6bb0'][Math.floor(r() * 5)],
                { line: 5 },
              );
          pen.shape(box(170, 1086, 780, 56, 10), '#8a5136', { smooth: false });
          pen.shape(box(L, 1370, W, 660), '#c2a27a', { smooth: false });
        },
      },
      {
        depth: 0.96,
        draw(pen) {
          pen.shape(box(90, 1350, 900, 44, 14), '#b06a4c', { smooth: false });
          for (const q of [140, 900]) pen.shape(box(q, 1390, 46, 170), '#8a5136', { smooth: false });
        },
      },
    ],
    live: [
      {
        depth: 0.9,
        draw(pen, e) {
          for (let i = 0; i < 7; i++) {
            const a = Math.sin(e.t * 1.9 + i * 0.9) * (0.05 + e.wind * 0.18),
              x = 262 + i * 98;
            for (let k = 0; k < 3; k++)
              pen.shape(
                move2(box(x - 24, 676 + k * 48, 48, 44, 5), a * (k + 1) * 26),
                ['#f2b13c', '#c4553f', '#5fb7a8'][(i + k) % 3],
                { line: 4, smooth: false },
              );
          }
        },
      },
    ],
  },
  rooftop: {
    about: 'a rooftop over the city with a clothes line',
    floor: 1540,
    seat: 150,
    spots: [360, 700, 860],
    lamp: [240, 640, 620],
    layers: [
      {
        depth: 0.2,
        draw(pen, e) {
          e.sky();
          sun(pen, 260, 520, 104, e.time);
          if (e.time === 'night') {
            const r = rng('stars');
            for (let i = 0; i < 60; i++) pen.mark(oval(L + r() * W, r() * 820, 2 + r() * 3, 2 + r() * 3, 0, 6), '#fff0cf');
          } else cloud(pen, 820, 330, 1.1);
        },
      },
      {
        depth: 0.42,
        draw(pen, e) {
          const r = rng('city');
          let x = L;
          while (x < L + W) {
            const w = 110 + r() * 110,
              h = 180 + r() * 420;
            pen.shape(box(x, 1240 - h, w, h + 40), ['#7f86ae', '#9a86a8', '#6d8fa5'][Math.floor(r() * 3)], { smooth: false });
            for (let j = 0; j < Math.floor(h / 78); j++)
              for (let i = 0; i < 2; i++)
                if (r() > 0.4)
                  pen.shape(
                    box(x + 18 + i * (w * 0.44), 1240 - h + 26 + j * 74, w * 0.28, 38),
                    e.time === 'night' || e.time === 'sunset' ? '#ffd27a' : '#c9dfe0',
                    { smooth: false, line: 4, glow: true },
                  );
            x += w + 4;
          }
        },
      },
      {
        depth: 0.92,
        draw(pen) {
          pen.shape(box(L, 1240, W, 120), '#c98b6a', { smooth: false });
          pen.shape(box(L, 1224, W, 34, 6), '#e4b98e', { smooth: false });
          pen.shape(box(L, 1350, W, 680), '#a88f86', { smooth: false });
          for (let i = 0; i < 5; i++)
            pen.stroke(
              [
                [L, 1450 + i * 110],
                [L + W, 1450 + i * 110],
              ],
              '#8f776f',
              6,
            );
          pen.shape(box(66, 760, 30, 620, 8), '#6b5048', { smooth: false });
          pen.shape(box(1000, 760, 30, 620, 8), '#6b5048', { smooth: false });
        },
      },
    ],
    live: [
      {
        depth: 0.92,
        draw(pen, e) {
          pen.stroke(
            [
              [80, 800],
              [540, 870],
              [1014, 800],
            ],
            '#efe6d4',
            8,
            { solid: true },
          );
          [
            ['#e8673c', 130, 210],
            ['#f2e4c4', 170, 260],
            ['#3f8f88', 120, 190],
            ['#d9a02f', 150, 230],
            ['#b8506a', 110, 180],
          ].forEach(([c, w, h], i) => {
            const x = 130 + i * 172,
              y = 800 + Math.sin(((x + w / 2 - 80) / 934) * Math.PI) * 58,
              s = (k) => Math.sin(e.t * 2.6 + i * 0.8 - k * 1.1) * (14 + e.wind * 44) * k;
            pen.shape(
              [
                [x, y],
                [x + w, y],
                [x + w + s(0.5), y + h * 0.5],
                [x + w + s(1), y + h],
                [x + w * 0.5 + s(1), y + h + 10 + s(1) * 0.2],
                [x + s(1), y + h],
                [x + s(0.5), y + h * 0.5],
              ],
              c,
              { smooth: false },
            );
          });
        },
      },
    ],
  },
  field: {
    about: 'rice fields with a hut and mountains',
    floor: 1540,
    seat: 110,
    spots: [370, 700, 860],
    lamp: [760, 520, 640],
    layers: [
      {
        depth: 0.2,
        draw(pen, e) {
          e.sky();
          sun(pen, 770, 520, 108, e.time);
          cloud(pen, 250, 360, 1.2);
          pen.shape(
            [
              [L, 980],
              [-20, 700],
              [170, 820],
              [400, 560],
              [620, 800],
              [860, 660],
              [1080, 830],
              [L + W, 720],
              [L + W, 1100],
              [L, 1100],
            ],
            e.time === 'night' ? '#3a4878' : '#7fa7a8',
          );
        },
      },
      {
        depth: 0.55,
        draw(pen) {
          [
            ['#a9b85a', 960],
            ['#8fa64c', 1070],
            ['#c3c26a', 1180],
            ['#7f9a45', 1290],
          ].forEach(([c, y], i) => {
            pen.shape(
              [
                [L, y + 30],
                [120, y - 16 + i * 6],
                [560, y + 26],
                [940, y - 20],
                [L + W, y + 20],
                [L + W, 1500],
                [L, 1500],
              ],
              c,
            );
            for (let k = 0; k < 16; k++)
              pen.stroke(
                [
                  [L + 40 + k * 96 + (i % 2) * 44, y + 74],
                  [L + 46 + k * 96 + (i % 2) * 44, y + 48],
                ],
                '#5f7a34',
                7,
              );
          });
          pen.shape(box(150, 850, 170, 130, 4), '#b5814e', { smooth: false });
          pen.shape(
            [
              [104, 866],
              [235, 740],
              [366, 866],
            ],
            '#8a5b36',
            { smooth: false },
          );
          for (const q of [166, 290])
            pen.stroke(
              [
                [q, 980],
                [q, 1040],
              ],
              '#6d4730',
              12,
              { solid: true },
            );
        },
      },
      {
        depth: 0.95,
        draw(pen) {
          pen.shape(
            [
              [L, 1400],
              [300, 1376],
              [760, 1402],
              [L + W, 1380],
              [L + W, 2060],
              [L, 2060],
            ],
            '#a5764a',
          );
        },
      },
    ],
    live: [
      {
        depth: 0.4,
        draw(pen, e) {
          for (let i = 0; i < 4; i++) {
            const x = ((e.t * 46 + i * 330) % 1500) + L,
              y = 520 + i * 46 + Math.sin(e.t + i) * 16,
              f = Math.sin(e.t * 9 + i * 2) * 20;
            pen.stroke(
              [
                [x - 34, y - f],
                [x, y],
                [x + 34, y - f],
              ],
              '#4a3f4d',
              8,
              { solid: true },
            );
          }
        },
      },
      {
        depth: 1.12,
        over: true,
        draw(pen, e) {
          for (let i = 0; i < 22; i++) {
            const x = L + i * 70,
              a = -1.57 + Math.sin(e.t * 1.9 + i * 0.5) * (0.12 + e.wind * 0.22) + ((i * 37) % 10) * 0.03 - 0.15;
            leaf(pen, x, 1960, a, 230 + ((i * 53) % 90), i % 3 ? '#7f9a45' : '#a9b85a');
          }
        },
      },
    ],
  },
};
const move2 = (pts, dx) => pts.map(([a, b]) => [a + dx, b]);
// The street outside a moving window: three speeds, so it feels deep.
function street(pen, e, go, floor) {
  const c = e.time === 'night' ? ['#39406e', '#4b4f80'] : e.time === 'sunset' ? ['#b05a74', '#c9786a'] : ['#8fb8b4', '#a9c4a8'],
    span = (n, w, v = w === 420 ? 1 : 0.42, of = 6) => ((((n * w - ((go * v) % (w * of))) % (w * of)) + w * of) % (w * of)) - 500;
  for (let i = 0; i < 6; i++) {
    const x = span(i, 380);
    pen.shape(box(x, floor - 330 - ((i * 71) % 130), 330, 520), c[i % 2], { smooth: false, line: 6 });
    for (let k = 0; k < 2; k++)
      pen.shape(
        box(x + 50 + k * 130, floor - 250 - ((i * 71) % 130), 74, 82),
        e.time === 'night' || e.time === 'sunset' ? '#ffd27a' : '#e6f0dc',
        { smooth: false, line: 5, glow: true },
      );
  }
  pen.shape(box(L, floor - 90, W, 130), '#8d7f86', { smooth: false, line: 0 });
  for (let i = 0; i < 6; i++) {
    const x = span(i, 420);
    if (i % 3 === 0) {
      pen.shape(box(x, 380, 30, floor - 380), '#4a3f4d', { smooth: false });
    } else if (i === 1) {
      pen.shape(box(x + 34, floor - 210, 26, 220), '#6b4a36', { smooth: false });
      pen.shape(oval(x + 48, floor - 280, 108, 96, 0, 12), '#5f9a6a');
      pen.shape(oval(x + 100, floor - 250, 66, 60, 0, 12), '#4d8759');
    } else if (i === 4) {
      // a banana plant, for a change
      for (const [a, b, r] of [
        [-70, -270, -0.9],
        [70, -280, 0.9],
        [-24, -340, -0.35],
        [34, -336, 0.4],
      ])
        pen.shape(oval(x + 60 + a, floor + b, 30, 104, r, 12), a < 0 ? '#6fa45c' : '#5b9152');
      pen.shape(box(x + 46, floor - 220, 30, 230), '#a8a85e', { smooth: false });
    } else {
      // a stall with an awning
      pen.shape(box(x, floor - 170, 250, 180), '#c9a57a', { smooth: false });
      pen.shape(
        [
          [x - 24, floor - 170],
          [x + 20, floor - 236],
          [x + 230, floor - 236],
          [x + 274, floor - 170],
        ],
        i === 2 ? '#c4553f' : '#3f7f9a',
        { smooth: false },
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    // traffic keeps its own speed
    const x = span(i, 940, [0.62, 0.62, 0.62][i], 3) + [0, 120, -90][i];
    pen.shape(box(x, floor - 110, 250, 110, 26), ['#d9a02f', '#3f8f88', '#e8e0d0'][i]);
    pen.shape(box(x + 50, floor - 174, 150, 76, 22), '#cfe4e2');
    for (const q of [54, 196]) pen.shape(oval(x + q, floor, 30), '#3a2f45');
  }
}
function steam(pen, e, x, y) {
  for (let i = 0; i < 4; i++) {
    const q = (e.t * 0.42 + i / 4) % 1,
      r = 12 + q * 40;
    if (pen.look === 'ink' || pen.look === 'clay') e.x.globalAlpha = (1 - q) * 0.7;
    pen.shape(oval(x + Math.sin(e.t * 1.4 + i * 2) * 26 * q, y - q * 210, r, r * 0.85, 0, 12), '#fff3e0', {
      line: pen.look === 'ink' ? 0 : 4,
      flat: pen.look === 'ink',
    });
    e.x.globalAlpha = 1;
  }
}
function curtain(pen, e, x, y, w, c) {
  for (const s of [0, 1]) {
    const x0 = s ? x + w : x,
      d = s ? -1 : 1,
      b = (k) => Math.sin(e.t * 1.6 + k + s) * (9 + e.wind * 60) + e.wind * 34;
    pen.shape(
      [
        [x0, y],
        [x0 + d * 104, y],
        [x0 + d * 92 + b(0.5) * 0.4, y + 150],
        [x0 + d * 70 + b(1), y + 330],
        [x0 + b(1.4) * 0.6, y + 336],
        [x0 - d * 6, y + 150],
      ],
      c,
    );
  }
}
function leafFall(pen, e, i) {
  const q = (e.t * (0.14 + i * 0.03) + i * 0.37) % 1,
    x = 100 + i * 340 + Math.sin(q * 11 + i) * 90 + e.wind * q * 500;
  leaf(pen, x, 520 + q * 1000, Math.sin(q * 14) * 1.4, 44, ['#d9a02f', '#c4553f', '#8fa64c'][i]);
}
export const placeNames = Object.keys(places);
