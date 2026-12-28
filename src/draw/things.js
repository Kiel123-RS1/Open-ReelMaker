// Things people can hold. Anything else is an emoji or a file from drawings/.
import { oval, box } from './pens.js';

export const things = {
  coins: (p, x, y) => {
    for (const [a, b] of [
      [-24, -22],
      [18, -38],
    ]) {
      p.shape(oval(x + a, y + b, 27), '#f2c04a');
      p.stroke(
        [
          [x + a - 8, y + b - 12],
          [x + a + 7, y + b - 4],
          [x + a - 8, y + b + 4],
        ],
        '#8a5a1c',
        6,
      );
    }
  },
  pandesal: (p, x, y) => {
    p.shape(oval(x, y - 34, 74, 46), '#d99a4e');
    p.shape(oval(x - 4, y - 48, 58, 26), '#eab86e', { line: 0 });
    for (const [a, b] of [
      [-34, -56],
      [-6, -64],
      [24, -54],
      [40, -38],
      [-16, -44],
    ])
      p.mark(oval(x + a, y + b, 4, 3), '#fff0cf');
  },
  coin: (p, x, y) => {
    p.shape(oval(x, y - 26, 27), '#f2c04a');
    p.stroke(
      [
        [x - 8, y - 38],
        [x + 7, y - 30],
        [x - 8, y - 22],
      ],
      '#8a5a1c',
      6,
    );
  },
  letter: (p, x, y) => {
    p.shape(box(x - 62, y - 70, 124, 84), '#fff3dc', { smooth: false });
    p.stroke(
      [
        [x - 58, y - 66],
        [x, y - 22],
        [x + 58, y - 66],
      ],
      '#8a5136',
      7,
    );
  },
  photo: (p, x, y) => {
    p.shape(box(x - 54, y - 104, 108, 128), '#fff6e6', { smooth: false });
    p.shape(box(x - 42, y - 92, 84, 82), '#6fa5a0', { smooth: false, line: 5 });
    p.mark(oval(x - 16, y - 46, 14));
    p.mark(oval(x + 17, y - 40, 12));
  },
  phone: (p, x, y) => {
    p.shape(box(x - 34, y - 104, 68, 118, 12), '#33303c');
    p.shape(box(x - 26, y - 92, 52, 88, 5), '#cfeef0', { line: 0, glow: true });
  },
  cup: (p, x, y) => {
    p.shape(box(x - 34, y - 62, 68, 72, 14), '#f4ead6');
    p.stroke(
      [
        [x + 34, y - 46],
        [x + 58, y - 30],
        [x + 34, y - 10],
      ],
      '#f4ead6',
      13,
    );
  },
  lunchbox: (p, x, y) => {
    p.shape(box(x - 74, y - 62, 148, 86, 18), '#4d9aa0');
    p.stroke(
      [
        [x - 74, y - 32],
        [x + 74, y - 32],
      ],
      '#2f6f76',
      8,
    );
    p.stroke(
      [
        [x - 30, y - 62],
        [x, y - 92],
        [x + 30, y - 62],
      ],
      '#2f6f76',
      11,
    );
  },
  bag: (p, x, y) => {
    p.shape(box(x - 80, y - 40, 160, 130, 26), '#8a5b3c');
    p.stroke(
      [
        [x - 40, y - 40],
        [x, y - 96],
        [x + 40, y - 40],
      ],
      '#6d452c',
      14,
    );
  },
  book: (p, x, y) => {
    p.shape(
      [
        [x - 84, y - 70],
        [x, y - 52],
        [x + 84, y - 70],
        [x + 84, y + 14],
        [x, y + 32],
        [x - 84, y + 14],
      ],
      '#f7eed8',
      { smooth: false },
    );
    p.stroke(
      [
        [x, y - 52],
        [x, y + 32],
      ],
      '#8a5136',
      7,
    );
  },
  key: (p, x, y) => {
    p.stroke([...oval(x, y - 44, 20, 20, 0, 12), [x + 20, y - 44]], '#e0a83a', 11);
    p.stroke(
      [
        [x, y - 24],
        [x, y + 34],
      ],
      '#e0a83a',
      11,
    );
    p.stroke(
      [
        [x, y + 30],
        [x + 20, y + 30],
      ],
      '#e0a83a',
      10,
    );
  },
  plant: (p, x, y) => {
    p.shape(
      [
        [x - 42, y - 34],
        [x + 42, y - 34],
        [x + 30, y + 40],
        [x - 30, y + 40],
      ],
      '#c4684a',
      { smooth: false },
    );
    for (const [a, b] of [
      [-46, -98],
      [0, -130],
      [46, -98],
    ])
      p.shape(
        [
          [x, y - 34],
          [x + a * 0.9 - 16, y + b * 0.6],
          [x + a, y + b],
          [x + a * 0.6 + 16, y + b * 0.55],
        ],
        '#5f9a5a',
      );
  },
  slipper: (p, x, y) => {
    p.shape(oval(x, y - 10, 66, 22, -0.06), '#e8a13c');
    p.shape(oval(x + 2, y - 17, 56, 14, -0.06), '#f6d79a', { line: 0 });
    p.stroke(
      [
        [x + 34, y - 22],
        [x + 8, y - 50],
        [x - 14, y - 20],
      ],
      '#c4402f',
      11,
      { solid: true },
    );
  },
  lantern: (p, x, y) => {
    // a kerosene lamp
    p.stroke(
      [
        [x - 30, y - 96],
        [x, y - 128],
        [x + 30, y - 96],
      ],
      '#4a3140',
      8,
      { solid: true },
    );
    p.shape(oval(x, y - 60, 40, 46, 0, 12), '#ffd27a', { glow: true });
    p.shape(oval(x, y - 54, 12, 22, 0, 10), '#fff6da', { line: 0, glow: true });
    p.shape(box(x - 30, y - 110, 60, 18, 6), '#8c5a3c', { smooth: false });
    p.shape(box(x - 38, y - 22, 76, 28, 8), '#8c5a3c', { smooth: false });
  },
  radio: (p, x, y) => {
    p.shape(box(x - 82, y - 72, 164, 100, 14), '#d98a3c');
    p.shape(oval(x - 34, y - 22, 34), '#4a3440');
    p.stroke(
      [
        [x + 18, y - 44],
        [x + 62, y - 44],
      ],
      '#4a3440',
      9,
    );
    p.stroke(
      [
        [x + 56, y - 72],
        [x + 84, y - 150],
      ],
      '#b9b4ae',
      7,
      { solid: true },
    );
  },
  ball: (p, x, y) => {
    p.shape(oval(x, y - 30, 48), '#e07b34');
    p.stroke(
      [
        [x - 46, y - 30],
        [x, y - 18],
        [x + 46, y - 30],
      ],
      '#4a2a22',
      6,
    );
    p.stroke(
      [
        [x, y - 78],
        [x + 12, y - 30],
        [x, y + 18],
      ],
      '#4a2a22',
      6,
    );
  },
};
