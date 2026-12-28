// Turns a finished picture into something else: big pixels, tiles, two inks, comic dots.
// They read the picture at a smaller size, so a whole video stays quick to make.
// Looks import this file, so it mustn't import anything that loads the looks.
import { createCanvas } from '@napi-rs/canvas';
import { rng } from './maths.js';

const small = createCanvas(8, 8),
  px = small.getContext('2d', { willReadFrequently: true });
// The picture at w x h, as raw numbers.
function read(x, w, h) {
  if (small.width !== w || small.height !== h) {
    small.width = w;
    small.height = h;
  }
  px.imageSmoothingEnabled = true;
  px.imageSmoothingQuality = 'medium';
  px.drawImage(x.canvas, 0, 0, w, h);
  return px.getImageData(0, 0, w, h);
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

// Big square pixels in a fixed set of colours, like an old game cartridge.
export function pixels(x, { cell = 8, colors }) {
  const w = Math.round(1080 / cell),
    h = Math.round(1920 / cell),
    im = read(x, w, h),
    d = im.data,
    set = colors.map(hex),
    seen = new Map();
  for (let i = 0; i < w * h; i++) {
    const p = i * 4,
      n = (BAYER[((i % w) % 4) + (Math.floor(i / w) % 4) * 4] / 16 - 0.47) * 26,
      r = d[p] + n,
      g = d[p + 1] + n,
      b = d[p + 2] + n,
      key = ((r >> 3) << 12) | ((g >> 3) << 6) | (b >> 3);
    let best = seen.get(key);
    if (best == null) {
      let near = Infinity;
      set.forEach((c, k) => {
        const far = (r - c[0]) ** 2 * 0.3 + (g - c[1]) ** 2 * 0.59 + (b - c[2]) ** 2 * 0.2;
        if (far < near) [near, best] = [far, k];
      });
      seen.set(key, best);
    }
    [d[p], d[p + 1], d[p + 2]] = set[best];
    d[p + 3] = 255;
  }
  px.putImageData(im, 0, 0);
  x.imageSmoothingEnabled = false;
  x.drawImage(small, 0, 0, 1080, 1920);
  x.imageSmoothingEnabled = true;
}
// Small stone tiles with dark grout. Every tile is one colour and sits a little crooked.
let tilt = null;
export function mosaic(x, { cell = 20, grout = '#3b3430' } = {}) {
  const w = Math.ceil(1080 / cell),
    h = Math.ceil(1920 / cell),
    d = read(x, w, h).data;
  if (tilt?.n !== w * h) {
    const r = rng('tiles');
    tilt = { n: w * h, v: Array.from({ length: w * h }, () => [r() * 1.6, r() * 1.6, 1.08 + r() * 0.26, r() * 1.6]) };
  }
  x.fillStyle = grout;
  x.fillRect(0, 0, 1080, 1920);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i,
        p = k * 4,
        [a, b, l, c] = tilt.v[k],
        q = (v) => Math.min(255, Math.round((v / 16 + 0.5) | 0) * 16 * l);
      x.fillStyle = `rgb(${q(d[p])},${q(d[p + 1])},${q(d[p + 2])})`;
      const X = i * cell + 1,
        Y = j * cell + 1,
        S = cell - 2;
      x.beginPath();
      x.moveTo(X + a, Y + b);
      x.lineTo(X + S - b, Y + c);
      x.lineTo(X + S - c, Y + S + a);
      x.lineTo(X + b, Y + S - c);
      x.fill();
    }
}
// Printed twice, in two inks that never line up perfectly.
export function twoInks(x, { a = '#ff5a4d', b = '#1f5fbf', paper = '#f7f1e3', cell = 8, off = 7 } = {}) {
  const w = 540,
    h = 960,
    n = cell / 2,
    im = read(x, w, h),
    d = im.data,
    P = hex(paper),
    // each ink takes light away from the paper, so where both land they mix
    [A, B] = [a, b].map((c) => hex(c).map((v) => v / 255)),
    src = new Uint8ClampedArray(d),
    ox = Math.round(off / 2),
    oy = Math.round(off * 0.3);
  // the warm plate takes what is dark or red, the cool plate what is dark or blue
  const warm = (p) => 1.1 - (src[p] * 0.12 + src[p + 1] * 0.55 + src[p + 2] * 0.33) / 205,
    cool = (p) => 1.12 - (src[p] * 0.86 + src[p + 1] * 0.2 - src[p + 2] * 0.06) / 190;
  const dot = (i, j, turn, k) => {
    if (k <= 0.05) return 0;
    if (k >= 0.9) return 1;
    const u = i * turn[0] - j * turn[1],
      v = i * turn[1] + j * turn[0],
      m = Math.abs(((u % n) + n) % n) - n / 2,
      q = Math.abs(((v % n) + n) % n) - n / 2,
      R = Math.sqrt(k) * n * 0.62;
    return Math.min(1, Math.max(0, R - Math.hypot(m, q) + 0.5));
  };
  const t1 = [Math.cos(0.26), Math.sin(0.26)],
    t2 = [Math.cos(1.31), Math.sin(1.31)];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const p = (j * w + i) * 4,
        q = (Math.max(0, j - oy) * w + Math.max(0, i - ox)) * 4,
        k = dot(i, j, t1, warm(p)),
        c = dot(i, j, t2, cool(q));
      for (let z = 0; z < 3; z++) d[p + z] = P[z] * (1 - k * (1 - A[z])) * (1 - c * (1 - B[z]));
      d[p + 3] = 255;
    }
  px.putImageData(im, 0, 0);
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  x.drawImage(small, 0, 0, 1080, 1920);
}
// Black, white and grey dots, like a printed comic.
export function screentone(x, { cell = 10, dark = 0.3, mid = 0.62 } = {}) {
  const w = 540,
    h = 960,
    im = read(x, w, h),
    d = im.data,
    c = cell / 2;
  for (let i = 0; i < w * h; i++) {
    const p = i * 4,
      l = (d[p] * 0.34 + d[p + 1] * 0.55 + d[p + 2] * 0.11) / 255,
      a = i % w,
      b = Math.floor(i / w),
      row = Math.floor(b / c),
      u = (a + (row % 2 ? c / 2 : 0)) % c,
      v = b % c,
      r = Math.hypot(u - c / 2, v - c / 2) / c,
      k = l < dark ? 0 : l > mid ? 255 : r < Math.sqrt(((mid - l) / (mid - dark)) * 0.22 + 0.02) ? 20 : 252;
    d[p] = d[p + 1] = d[p + 2] = k;
    d[p + 3] = 255;
  }
  px.putImageData(im, 0, 0);
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  x.drawImage(small, 0, 0, 1080, 1920);
}
