// Small drawing helpers shared by every style and scene.
// Everything here is plain Canvas 2D, the same API a web page has.
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { drawings } from '../pieces.js';
import { rng, mix } from './maths.js';

export const W = 1080,
  H = 1920;
// Instagram puts its own buttons and text over the top and bottom of a reel.
// Keep anything people must read inside this box.
export const SAFE = { x: 70, y: 240, w: 940, h: 1230 };

const FONT_DIR = fileURLToPath(new URL('../../fonts/', import.meta.url));
let fontsReady = false;
export function loadFonts() {
  if (fontsReady) return;
  for (const f of readdirSync(FONT_DIR))
    if (/\.(ttf|otf)$/.test(f)) GlobalFonts.registerFromPath(path.join(FONT_DIR, f), path.parse(f).name);
  for (const [name, v] of Object.entries(JSON.parse(readFileSync(path.join(FONT_DIR, 'captions', 'fonts.json'), 'utf8'))))
    GlobalFonts.registerFromPath(path.join(FONT_DIR, 'captions', v.file ?? v), name);
  fontsReady = true;
}
export const make = (w, h) => createCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));
export { loadImage };

export { rng, clamp, mix } from './maths.js';

// ---------- text
export const plain = (s) => String(s ?? '').replace(/\*/g, '');
// "pay *first*" -> [{text:'pay', hot:false}, {text:'first', hot:true}]
export function parseWords(str) {
  let on = false;
  return String(str ?? '')
    .split(/\s+/)
    .map((raw) => {
      let text = '',
        hot = false;
      for (const c of raw) {
        if (c === '*') on = !on;
        else {
          text += c;
          if (on) hot = true;
        }
      }
      return { text, hot };
    })
    .filter((w) => w.text);
}
const measureCanvas = make(8, 8).getContext('2d');
export function textWidth(str, font, spacing = 0) {
  measureCanvas.font = font;
  return measureCanvas.measureText(str).width + spacing * str.length;
}
// The largest size at which the words fit the box. Never splits or drops a word.
export function fit(str, { font, w, h, max = 400, min = 5, leading = 1, upper = false, maxLines = 9 }) {
  const words = typeof str === 'string' ? parseWords(str) : str;
  if (upper) for (const o of words) o.text = o.text.toLocaleUpperCase();
  const face = (s) => `${s}px "${font}", "Noto", sans-serif`;
  const unit = 100,
    sp = textWidth(' ', face(unit)) / unit;
  const ws = words.map((o) => textWidth(o.text, face(unit)) / unit);
  const wrap = (size, width) => {
    const lines = [[]];
    let x = 0;
    words.forEach((o, i) => {
      const ww = ws[i] * size;
      if (lines.at(-1).length && x + sp * size + ww > width) {
        lines.push([]);
        x = 0;
      }
      x += (lines.at(-1).length ? sp * size : 0) + ww;
      lines.at(-1).push({ ...o, i, w: ww });
    });
    return lines;
  };
  let lo = min,
    hi = max;
  const ok = (size) => {
    const l = wrap(size, w);
    return Math.max(...ws) * size <= w && l.length * size * leading <= h && l.length <= maxLines;
  };
  if (!words.length) return { size: min, lines: [], font: face(min), height: 0, space: 0 };
  while (hi - lo > 0.5) {
    const m = (lo + hi) / 2;
    ok(m) ? (lo = m) : (hi = m);
  }
  const size = Math.floor(lo);
  // even out the line lengths so there is no lonely last word
  let lines = wrap(size, w);
  const n = lines.length;
  for (let width = w; width > w * 0.35; width -= 8) {
    const l = wrap(size, width);
    if (l.length > n) break;
    lines = l;
  }
  for (const l of lines) l.width = l.reduce((a, o) => a + o.w, 0) + sp * size * (l.length - 1);
  return { size, lines, font: face(size), leading: size * leading, height: n * size * leading, space: sp * size };
}
// Draws fitted text word by word. cb(word, x, y) may return false to skip a word, or a colour.
export function drawText(x, f, bx, by, { align = 'left', w = 0, base = 0.8, color = '#000', bold = 0, cb } = {}) {
  x.font = f.font;
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  f.lines.forEach((l, li) => {
    let px = bx + (align === 'center' ? (w - l.width) / 2 : align === 'right' ? w - l.width : 0);
    const py = by + li * f.leading + f.size * base;
    for (const o of l) {
      const r = cb ? cb(o, px, py, li) : color;
      if (r !== false) {
        x.fillStyle = typeof r === 'string' ? r : color;
        glyphs(x, o.text, px, py, f.size);
        if (bold) {
          x.strokeStyle = x.fillStyle;
          x.lineWidth = f.size * bold;
          x.lineJoin = 'round';
          // where the peso sign is drawn by hand, it's heavy enough already
          let at = px;
          for (const part of drawnPeso(x) ? o.text.split(/(₱)/) : [o.text]) {
            if (part !== '₱') x.strokeText(part, at, py);
            at += x.measureText(part).width;
          }
        }
      }
      px += o.w + f.space;
    }
  });
}
// Fonts without a peso sign get one drawn from their own P.
const drawnPeso = (x) => /Knewave|Marker|Gochi|League|Gloock/.test(x.font);
export function glyphs(x, str, px, py, size) {
  if (!str.includes('₱')) return x.fillText(str, px, py);
  if (!drawnPeso(x)) return x.fillText(str, px, py);
  for (const part of str.split(/(₱)/)) {
    if (!part) continue;
    if (part !== '₱') {
      x.fillText(part, px, py);
      px += x.measureText(part).width;
      continue;
    }
    const pw = x.measureText('P').width;
    x.fillText('P', px, py);
    x.fillRect(px - size * 0.05, py - size * 0.53, pw + size * 0.1, size * 0.045);
    x.fillRect(px - size * 0.05, py - size * 0.42, pw + size * 0.1, size * 0.045);
    px += x.measureText('₱').width;
  }
}

// ---------- surfaces
export function noise(w, h, seed, { lo = 0, hi = 255, alpha = 40, scale = 1 } = {}) {
  const r = rng(seed),
    c = make(w / scale, h / scale),
    x = c.getContext('2d'),
    d = x.createImageData(c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = mix(lo, hi, r());
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = alpha * r();
  }
  x.putImageData(d, 0, 0);
  if (scale === 1) return c;
  const o = make(w, h),
    ox = o.getContext('2d');
  ox.imageSmoothingEnabled = true;
  ox.drawImage(c, 0, 0, w, h);
  return o;
}
// A rough-edged sheet outline, like paper cut or torn by hand.
export function sheet(x, bx, by, w, h, r, { rough = 3, step = 26, torn = [] } = {}) {
  const side = (x0, y0, x1, y1, name) => {
    const len = Math.hypot(x1 - x0, y1 - y0),
      t = torn.includes(name),
      st = t ? 9 : step,
      a = t ? rough * 3 : rough;
    const nx = -(y1 - y0) / len,
      ny = (x1 - x0) / len;
    let slow = 0;
    for (let d = 0; d < len; d += st) {
      slow = slow * 0.8 + (r() - 0.5) * a;
      const k = slow + (t ? (r() - 0.5) * a * 0.7 : 0);
      x.lineTo(x0 + ((x1 - x0) * d) / len + nx * k, y0 + ((y1 - y0) * d) / len + ny * k);
    }
  };
  x.beginPath();
  x.moveTo(bx, by);
  side(bx, by, bx + w, by, 'top');
  side(bx + w, by, bx + w, by + h, 'right');
  side(bx + w, by + h, bx, by + h, 'bottom');
  side(bx, by + h, bx, by, 'left');
  x.closePath();
}
export function shadow(x, color, blur, dx, dy) {
  x.shadowColor = color;
  x.shadowBlur = blur;
  x.shadowOffsetX = dx;
  x.shadowOffsetY = dy;
}
export function noShadow(x) {
  x.shadowColor = 'transparent';
  x.shadowBlur = x.shadowOffsetX = x.shadowOffsetY = 0;
}

// A picture word (an emoji) as grey levels, so each style can print it its own way.
// `emoji` can also be the name of a file in drawings/.
export function pictogram(emoji, size) {
  if (drawings[emoji]) {
    const c = make(size, size),
      x = c.getContext('2d');
    x.scale(size / 440, size / 440);
    x.translate(20, 20);
    drawings[emoji].draw(x);
    return c;
  }
  const c = make(size, size),
    x = c.getContext('2d');
  x.font = `${size * 0.8}px "Pictures"`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(emoji, size / 2, size * 0.54);
  return c;
}
// Reprints a picture with only a few inks, the way cheap packaging and old stamps look.
const GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function inks(src, colors, cell = 4) {
  const w = Math.ceil(src.width / cell),
    h = Math.ceil(src.height / cell),
    small = make(w, h),
    q = small.getContext('2d'),
    rgb = colors.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  q.imageSmoothingQuality = 'high';
  q.drawImage(src, 0, 0, w, h);
  const im = q.getImageData(0, 0, w, h),
    d = im.data;
  for (let i = 0; i < w * h; i++) {
    const p = i * 4,
      nudge = (GRID[((i % w) % 4) + (Math.floor(i / w) % 4) * 4] / 16 - 0.5) * 54;
    let best = 0,
      near = Infinity;
    rgb.forEach((c, n) => {
      const far = (d[p] + nudge - c[0]) ** 2 * 0.3 + (d[p + 1] + nudge - c[1]) ** 2 * 0.59 + (d[p + 2] + nudge - c[2]) ** 2 * 0.2;
      if (far < near) [near, best] = [far, n];
    });
    [d[p], d[p + 1], d[p + 2]] = rgb[best];
    d[p + 3] = d[p + 3] > 120 ? 255 : 0;
  }
  q.putImageData(im, 0, 0);
  const out = make(src.width, src.height),
    x = out.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(small, 0, 0, w * cell, h * cell);
  return out;
}
// Turns any drawing into newspaper dots.
export function halftone(src, { dot = 8, ink = [20, 18, 16], gamma = 1, angle = 0.4 } = {}) {
  const w = src.width,
    h = src.height,
    s = src.getContext('2d').getImageData(0, 0, w, h).data;
  const out = make(w, h),
    x = out.getContext('2d');
  x.fillStyle = `rgb(${ink})`;
  const ca = Math.cos(angle),
    sa = Math.sin(angle),
    R = Math.hypot(w, h);
  for (let v = -R; v < R; v += dot)
    for (let u = -R; u < R; u += dot) {
      const px = Math.round(w / 2 + u * ca - v * sa),
        py = Math.round(h / 2 + u * sa + v * ca);
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const i = (py * w + px) * 4,
        a = s[i + 3] / 255;
      if (a < 0.4) continue;
      const l = (s[i] * 0.3 + s[i + 1] * 0.59 + s[i + 2] * 0.11) / 255,
        k = Math.pow(1 - l, gamma);
      if (k < 0.04) continue;
      x.beginPath();
      x.arc(px, py, Math.sqrt(k) * dot * 0.74, 0, 7);
      x.fill();
    }
  return out;
}
// Turns any drawing into hard black dots, the way a till printer does it.
export function dither(src, { cell = 5, light = 1.12, ink = '#26262c' } = {}) {
  const gw = Math.ceil(src.width / cell),
    gh = Math.ceil(src.height / cell),
    sm = make(gw, gh),
    sx = sm.getContext('2d');
  sx.imageSmoothingEnabled = true;
  sx.imageSmoothingQuality = 'high';
  sx.drawImage(src, 0, 0, gw, gh);
  const d = sx.getImageData(0, 0, gw, gh).data,
    g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) {
    const a = d[i * 4 + 3] / 255,
      l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
    g[i] = 1 - a + a * Math.min(1, l * light);
  }
  const out = make(src.width, src.height),
    x = out.getContext('2d');
  x.fillStyle = ink;
  for (let y = 0; y < gh; y++)
    for (let i = 0; i < gw; i++) {
      const k = y * gw + i,
        on = g[k] < 0.5,
        e = g[k] - (on ? 0 : 1);
      if (on) x.fillRect(i * cell, y * cell, cell, cell);
      if (i + 1 < gw) g[k + 1] += (e * 7) / 16;
      if (y + 1 < gh) {
        if (i) g[k + gw - 1] += (e * 3) / 16;
        g[k + gw] += (e * 5) / 16;
        if (i + 1 < gw) g[k + gw + 1] += e / 16;
      }
    }
  return out;
}
export function cover(x, img, bx, by, w, h, zoom = 1) {
  const s = Math.max(w / img.width, h / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  x.save();
  x.beginPath();
  x.rect(bx, by, w, h);
  x.clip();
  x.drawImage(img, bx + (w - iw) / 2, by + (h - ih) / 2, iw, ih);
  x.restore();
}

// ---------- layout
// Splits a box into one box per block, giving loud things more room than quiet ones.
const ROOM = {
  big: 3,
  picture: 2.6,
  number: 2.6,
  title: 0.9,
  small: 0.9,
  item: 1,
  row: 0.9,
  total: 1.2,
  no: 2,
  yes: 2.2,
  photo: 4,
};
export function stack(blocks, box, gap = 24, room = {}) {
  const total = blocks.reduce((a, b) => a + (room[b.kind] ?? ROOM[b.kind] ?? 1), 0),
    free = box.h - gap * (blocks.length - 1);
  let y = box.y;
  return blocks.map((b) => {
    const h = (free * (room[b.kind] ?? ROOM[b.kind] ?? 1)) / total,
      r = { x: box.x, y, w: box.w, h };
    y += h + gap;
    return r;
  });
}
