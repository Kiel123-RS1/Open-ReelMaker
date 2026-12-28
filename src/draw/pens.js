// Ways to put the same drawing on the page. People and places are described once, as shapes made of
// points. A pen decides what a shape looks like: ink, clay, a cut-out shadow, pencil, thread, marker, and the ones in pens-more.js.
import { rng, clamp } from './maths.js';
import { morePens } from './pens-more.js';

// ---------- shapes are lists of [x, y]
export const oval = (cx, cy, rx, ry = rx, a = 0, n = 20) =>
  Array.from({ length: n }, (_, i) => {
    const q = (i / n) * Math.PI * 2,
      u = Math.cos(q) * rx,
      v = Math.sin(q) * ry;
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  });
export function box(x, y, w, h, r = 0) {
  if (!r)
    return [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
  r = Math.min(r, w / 2, h / 2);
  const out = [];
  for (const [cx, cy, a] of [
    [x + w - r, y + r, -Math.PI / 2],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, Math.PI / 2],
    [x + r, y + r, Math.PI],
  ])
    for (let i = 0; i <= 3; i++) out.push([cx + Math.cos(a + (i * Math.PI) / 6) * r, cy + Math.sin(a + (i * Math.PI) / 6) * r]);
  return out;
}
export const move = (pts, dx, dy = 0) => pts.map(([a, b]) => [a + dx, b + dy]);

const trace = (x, pts, { closed = true, smooth = true } = {}) => {
  x.beginPath();
  const n = pts.length;
  if (!smooth || n < 3) {
    pts.forEach(([a, b]) => x.lineTo(a, b));
  } else if (closed) {
    const mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    x.moveTo(...mid(0));
    for (let i = 1; i <= n; i++) x.quadraticCurveTo(...pts[i % n], ...mid(i));
  } else {
    x.moveTo(...pts[0]);
    for (let i = 1; i < n - 1; i++) {
      const last = i === n - 2;
      x.quadraticCurveTo(
        ...pts[i],
        last ? pts[i + 1][0] : (pts[i][0] + pts[i + 1][0]) / 2,
        last ? pts[i + 1][1] : (pts[i][1] + pts[i + 1][1]) / 2,
      );
    }
  }
  if (closed) x.closePath();
};
const bounds = (pts) => {
  let a = Infinity,
    b = Infinity,
    c = -Infinity,
    d = -Infinity;
  for (const [u, v] of pts) {
    a = Math.min(a, u);
    b = Math.min(b, v);
    c = Math.max(c, u);
    d = Math.max(d, v);
  }
  return [a, b, c - a, d - b];
};
const rgb = (c) => {
  const h = c.length === 4 ? c.replace(/[0-9a-f]/gi, '$&$&') : c;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const cache = new Map();
export function tint(c, by, to = by > 0 ? [255, 244, 224] : [42, 18, 48]) {
  // by > 0 goes towards warm light, by < 0 towards plum shadow
  const k = c + by + to;
  if (!cache.has(k)) {
    const a = Math.abs(by);
    cache.set(k, `rgb(${rgb(c).map((v, i) => Math.round(v + (to[i] - v) * a))})`);
  }
  return cache.get(k);
}
// Pushes every point around a little. A new `turn` gives a new drawing of the same thing.
const wobble = (pts, turn, much) => {
  const r = rng(`${turn}/${pts.length}/${Math.round(pts[0][0] / 9)}`);
  return pts.map(([a, b]) => [a + (r() - 0.5) * much, b + (r() - 0.5) * much]);
};

/* Every pen has:
   shape(points, colour, { smooth, flat, line })   something solid. flat: no shading, no outline
   stroke(points, colour, width, { smooth })        a line that is only a line: a wire, an eyebrow
   limb(points, colour, width)                      something long and round: an arm, a post
   mark(points, colour)                             small and dark: an eye, a button
   look                                             what the pen does to colour and light around the drawing */
const INK = '#3a1f30';
export const pens = {
  ink: (x) => ({
    look: 'ink',
    shape(pts, c, o = {}) {
      trace(x, pts, o);
      x.fillStyle = c;
      x.fill();
      if (!o.flat) {
        const [, , w, h] = bounds(pts),
          d = Math.min(26, Math.max(5, Math.min(w, h) * 0.13));
        x.save();
        x.clip();
        x.fillStyle = tint(c, -0.26);
        x.fill();
        trace(x, move(pts, -d, -d * 0.55), o);
        x.fillStyle = c;
        x.fill();
        x.restore();
      }
      if (o.line === 0 || o.flat) return;
      trace(x, pts, o);
      x.strokeStyle = o.ink ?? INK;
      x.lineJoin = x.lineCap = 'round';
      x.lineWidth = o.line ?? 8;
      x.stroke();
    },
    stroke(pts, c, w, o = {}) {
      trace(x, pts, { closed: false, ...o });
      x.strokeStyle = c;
      x.lineWidth = w;
      x.lineCap = x.lineJoin = 'round';
      x.stroke();
    },
    limb(pts, c, w, o = {}) {
      trace(x, pts, { closed: false });
      x.lineCap = o.cap ?? 'round';
      x.lineJoin = 'round';
      x.strokeStyle = INK;
      x.lineWidth = w + 14;
      x.stroke();
      x.strokeStyle = tint(c, -0.26);
      x.lineWidth = w;
      x.stroke();
      trace(x, move(pts, -w * 0.12, -w * 0.06), { closed: false });
      x.strokeStyle = c;
      x.lineWidth = w * 0.76;
      x.stroke();
    },
    mark(pts, c = INK) {
      trace(x, pts);
      x.fillStyle = c;
      x.fill();
    },
  }),

  // Modelling clay: no outlines, soft light from the top left, a dent here and there.
  clay: (x, { turn = 0 } = {}) => ({
    look: 'clay',
    shape(pts, c, o = {}) {
      const p = o.flat ? pts : wobble(pts, turn, 2.6),
        [bx, by, w, h] = bounds(p);
      trace(x, p, o);
      if (o.flat) {
        x.fillStyle = c;
        x.fill();
        return;
      }
      x.save();
      x.shadowColor = 'rgba(40,16,30,.42)';
      x.shadowBlur = 20;
      x.shadowOffsetX = 7;
      x.shadowOffsetY = 12;
      x.fillStyle = c;
      x.fill();
      x.restore();
      const g = x.createRadialGradient(bx + w * 0.32, by + h * 0.24, 0, bx + w * 0.42, by + h * 0.4, Math.max(w, h) * 0.78);
      g.addColorStop(0, tint(c, 0.34));
      g.addColorStop(0.45, c);
      g.addColorStop(1, tint(c, -0.42));
      x.fillStyle = g;
      x.fill();
      const r = rng(c + pts.length + this.part);
      if (w > 90 && h > 90 && w < 700 && this.part !== 'head' && r() > 0.45) {
        // a thumb print, now and then, never on a face
        x.save();
        x.clip();
        x.lineWidth = 2.2;
        for (let i = 0; i < 1; i++) {
          const a = bx + w * (0.2 + r() * 0.6),
            b = by + h * (0.2 + r() * 0.6),
            q = Math.min(w, h) * 0.12;
          for (let k = 1; k < 5; k++) {
            x.strokeStyle = k % 2 ? tint(c, -0.16) : tint(c, 0.14);
            x.beginPath();
            x.ellipse(a, b, q * k * 0.24, q * k * 0.32, r() * 3, r() * 0.9, 3.4 + r() * 2);
            x.stroke();
          }
        }
        x.restore();
      }
    },
    stroke(pts, c, w, o = {}) {
      trace(x, pts, { closed: false, ...o });
      x.lineCap = x.lineJoin = 'round';
      x.strokeStyle = tint(c.startsWith('#') ? c : '#444444', -0.3);
      x.lineWidth = w * 1.25;
      x.stroke();
      trace(x, move(pts, -w * 0.12, -w * 0.18), { closed: false, ...o });
      x.strokeStyle = c;
      x.lineWidth = w * 0.85;
      x.stroke();
    },
    limb(pts, c, w) {
      const p = wobble(pts, turn, 2.4);
      x.lineCap = x.lineJoin = 'round';
      trace(x, p, { closed: false });
      x.save();
      x.shadowColor = 'rgba(40,16,30,.4)';
      x.shadowBlur = 16;
      x.shadowOffsetX = 6;
      x.shadowOffsetY = 10;
      x.strokeStyle = tint(c, -0.4);
      x.lineWidth = w + 8;
      x.stroke();
      x.restore();
      for (const [k, d, q] of [
        [-0.18, 0.05, 0.9],
        [0, 0.1, 0.68],
        [0.2, 0.17, 0.32],
      ]) {
        trace(x, move(p, -w * d, -w * d), { closed: false });
        x.strokeStyle = k ? tint(c, k) : c;
        x.lineWidth = (w + 8) * q;
        x.stroke();
      }
    },
    mark(pts, c = '#2a1a22') {
      trace(x, pts);
      x.fillStyle = c;
      x.fill();
      const [bx, by, w, h] = bounds(pts);
      x.fillStyle = 'rgba(255,255,255,.75)';
      x.beginPath();
      x.arc(bx + w * 0.34, by + h * 0.28, Math.max(2, w * 0.16), 0, 7);
      x.fill();
    },
  }),

  // A shadow puppet: card and thin dyed leather, held against a lamp. People are solid card with slits the light
  // comes through. Places are leather: the paler the colour, the more light gets in.
  shadow: (x, { tone = '#1d0b12', light = '#ffc56b', leather = null } = {}) => {
    const dye = (c) => {
      if (!leather) return tone;
      const k = 'dye' + c + leather;
      if (!cache.has(k)) {
        const [r, g, b] = c[0] === '#' ? rgb(c) : [120, 80, 60],
          l = clamp((r * 0.3 + g * 0.59 + b * 0.11) / 255) ** 1.5 * 0.92,
          [a, z] = leather.map(rgb);
        cache.set(k, `rgb(${a.map((v, i) => Math.round(v + (z[i] - v) * l))})`);
      }
      return cache.get(k);
    };
    return {
      look: 'shadow',
      shape(pts, c, o = {}) {
        trace(x, pts, o);
        if (o.flat && !o.glow) return;
        x.fillStyle = o.glow ? light : dye(c);
        x.fill();
        if (o.line === 0) return;
        x.strokeStyle = leather ? dye('#30201c') : light;
        x.lineJoin = 'round';
        x.globalAlpha *= leather ? 0.8 : 0.42;
        x.lineWidth = leather ? 5 : 3;
        x.stroke();
        x.globalAlpha /= leather ? 0.8 : 0.42;
      },
      stroke(pts, c, w, o = {}) {
        trace(x, pts, { closed: false, ...o });
        x.lineCap = x.lineJoin = 'round';
        x.strokeStyle = leather || o.solid ? (leather ? dye(c) : tone) : light;
        x.lineWidth = leather || o.solid ? w : Math.max(4, w * 0.7);
        x.stroke();
      },
      limb(pts, c, w) {
        x.lineCap = x.lineJoin = 'round';
        trace(x, pts, { closed: false });
        x.strokeStyle = light;
        x.globalAlpha *= 0.42;
        x.lineWidth = w + 8;
        x.stroke();
        x.globalAlpha /= 0.42;
        x.strokeStyle = tone;
        x.lineWidth = w + 3;
        x.stroke();
        if (w > 20 && pts.length > 2) {
          // the pin that lets the joint turn
          const m = pts[Math.floor(pts.length / 2)];
          x.fillStyle = light;
          x.beginPath();
          x.arc(m[0], m[1], 4.5, 0, 7);
          x.fill();
        }
      },
      mark(pts, c) {
        trace(x, pts);
        x.fillStyle = leather ? dye(c ?? '#30201c') : light;
        x.fill();
      },
    };
  },

  // A flip book: pencil on small sheets, one red pencil for what matters. Every drawing is a new drawing.
  sketch: (x, { turn = 0, paper = '#f6f0e2' } = {}) => {
    const lines = (pts, c, w, o) => {
      for (let i = 0; i < 2; i++) {
        trace(x, wobble(pts, `${turn}${i}`, 5.5 + i * 3), o);
        x.strokeStyle = c;
        x.globalAlpha *= i ? 0.42 : 0.86;
        x.lineWidth = w * (i ? 0.6 : 1);
        x.lineCap = x.lineJoin = 'round';
        x.stroke();
        x.globalAlpha /= i ? 0.42 : 0.86;
      }
    };
    return {
      look: 'sketch',
      shape(pts, c, o = {}) {
        trace(x, pts, o);
        x.fillStyle = o.flat ? 'rgba(0,0,0,0)' : paper;
        x.fill();
        if (o.flat) return;
        const [r, g, b] = rgb(c),
          dark = 1 - (r * 0.3 + g * 0.59 + b * 0.11) / 255,
          red = r > 170 && g < 120 && b < 120;
        const skin = r > 90 && r > g * 1.12 && g > b * 1.08 && r - b > 45 && r - b < 125 && !red;
        if ((dark > 0.3 && !skin) || red) {
          const [bx, by, w, h] = bounds(pts),
            gap = red ? 11 : 26 - dark * 18,
            q = rng(`${turn}h${Math.round(w)}`),
            tilt = 0.45 + rng(c + pts.length)() * 0.9,
            from = red || dark > 0.62 ? -h : w * 0.22 - h * 0.3; // light things are only shaded on one side
          x.save();
          x.clip();
          x.beginPath();
          for (let k = from; k < w + h; k += gap) {
            x.moveTo(bx + k + q() * 5, by + h + 6);
            x.lineTo(bx + k + h * tilt + q() * 5, by - 6);
          }
          x.strokeStyle = red ? '#d8412f' : '#4a4650';
          x.globalAlpha *= red ? 0.75 : 0.5;
          x.lineWidth = red ? 6 : 4;
          x.stroke();
          x.restore();
        }
        if (o.line !== 0) lines(pts, '#38343f', 5, o);
      },
      stroke: (pts, c, w, o = {}) =>
        lines(pts, c === '#d8412f' ? c : '#38343f', Math.min(8, Math.max(4, w * 0.6)), { closed: false, ...o }),
      limb(pts, c, w) {
        x.lineCap = x.lineJoin = 'round';
        const p = wobble(pts, turn, 5);
        trace(x, p, { closed: false });
        x.strokeStyle = '#38343f';
        x.lineWidth = w + 10;
        x.globalAlpha *= 0.9;
        x.stroke();
        x.globalAlpha /= 0.9;
        x.strokeStyle = paper;
        x.lineWidth = w;
        x.stroke();
        const [r, g, b] = rgb(c),
          dark = 1 - (r * 0.3 + g * 0.59 + b * 0.11) / 255;
        if (dark > 0.35 || (r > 170 && g < 120)) {
          x.strokeStyle = r > 170 && g < 120 ? 'rgba(216,65,47,.55)' : `rgba(74,70,80,${dark * 0.5})`;
          x.lineWidth = w * 0.8;
          x.stroke();
        }
      },
      mark(pts) {
        trace(x, wobble(pts, turn, 2));
        x.fillStyle = '#2b2831';
        x.fill();
      },
    };
  },

  // Embroidery: filled with satin stitch, edged with a running stitch.
  stitch: (x, { turn = 0, thread } = {}) => ({
    look: 'stitch',
    shape(pts, c, o = {}) {
      const p = o.flat ? pts : wobble(pts, turn, 1.6);
      trace(x, p, o);
      if (!o.flat) {
        x.save();
        x.shadowColor = 'rgba(50,30,20,.35)';
        x.shadowBlur = 5;
        x.shadowOffsetY = 4;
        x.fillStyle = c;
        x.fill();
        x.restore();
      } else {
        x.fillStyle = c;
        x.fill();
      }
      const [bx, by, w, h] = bounds(p);
      x.save();
      x.clip();
      x.globalAlpha *= 0.9;
      if (thread) {
        // the thread runs a different way on every piece
        const turned = [0, 0.7, -0.5, 1.3, -1][Math.floor(rng(c + pts.length)() * 5)],
          far = Math.min(thread.width, Math.ceil(Math.hypot(w, h)) + 12);
        x.translate(bx + w / 2, by + h / 2);
        if (far < 700) x.rotate(turned);
        const [a, b] = far < 700 ? [far, far] : [Math.min(thread.width, w + 8), Math.min(thread.height, h + 8)];
        x.drawImage(thread, 0, 0, a, b, -a / 2, -b / 2, a, b);
      }
      x.restore();
      if (o.line === 0 || o.flat) return;
      trace(x, p, o);
      x.lineCap = 'round';
      x.setLineDash([17, 11]);
      x.lineWidth = 8;
      x.strokeStyle = tint(c, -0.55);
      x.stroke();
      x.lineWidth = 3;
      x.strokeStyle = tint(c, -0.2);
      x.stroke();
      x.setLineDash([]);
    },
    stroke(pts, c, w, o = {}) {
      trace(x, pts, { closed: false, ...o });
      x.lineCap = 'round';
      x.setLineDash([Math.max(12, w * 1.4), Math.max(8, w * 0.9)]);
      x.strokeStyle = c;
      x.lineWidth = Math.max(6, w * 0.8);
      x.stroke();
      x.setLineDash([]);
    },
    limb(pts, c, w) {
      x.lineCap = x.lineJoin = 'round';
      trace(x, pts, { closed: false });
      x.strokeStyle = tint(c, -0.5);
      x.lineWidth = w + 9;
      x.stroke();
      x.strokeStyle = c;
      x.lineWidth = w;
      x.stroke();
      x.lineCap = 'butt';
      x.setLineDash([4, 6]);
      x.strokeStyle = tint(c, 0.22);
      x.stroke();
      x.setLineDash([]);
    },
    mark(pts, c = '#2d1c26') {
      trace(x, pts);
      x.fillStyle = c;
      x.fill();
    },
  }),

  // A marker on a white board. `shown` counts how many strokes have been drawn so far, so it draws itself.
  marker: (x, { turn = 0, shown = Infinity } = {}) => {
    let n = 0;
    // A person is drawn head first, then body, arms and legs, whatever order the shapes are laid over each other.
    const FIRST = { head: 0, body: 26, arms: 36, legs: 46 },
      seen = {};
    let base = null;
    const next = () => {
      const part = pen.part;
      if (!part) {
        if (base !== null) n = base + 54;
        base = null;
        return clamp(shown - n++);
      }
      if (base === null) {
        base = n;
        for (const k in seen) delete seen[k];
      }
      return clamp(shown - (base + FIRST[part] + Math.min((seen[part] = (seen[part] ?? -1) + 1), part === 'head' ? 25 : 9)));
    };
    const line = (pts, c, w, o, part) => {
      if (part <= 0) return;
      const all = o.closed === false ? pts : [...pts, pts[0], pts[1]],
        p = wobble(all, 'm' + turn, 3).slice(0, Math.max(2, Math.ceil(all.length * part)));
      trace(x, p, { closed: false, smooth: o.smooth });
      x.strokeStyle = c;
      x.lineWidth = w;
      x.lineCap = x.lineJoin = 'round';
      x.stroke();
    };
    const COLORS = { r: '#d8362b', g: '#1f8a4c', b: '#1d5fc4', k: '#23222a' };
    const near = (c) => {
      const [r, g, b] = rgb(c);
      if (Math.max(r, g, b) - Math.min(r, g, b) < 40) return 'k';
      return r >= g && r >= b ? 'r' : g >= b ? 'g' : 'b';
    };
    const skin = (c) => {
      const [r, g, b] = rgb(c);
      return r > 90 && r > g * 1.12 && g > b * 1.08 && r - b > 40 && r - b < 125;
    };
    const pen = {
      look: 'marker',
      shape(pts, c, o = {}) {
        if (o.flat) return;
        const part = next();
        if (part <= 0) return;
        trace(x, pts, o);
        x.fillStyle = '#fbfbf8';
        if (part >= 1) x.fill();
        if (part >= 1 && rgb(c).every((v) => v < 90) && pen.part === 'head') {
          x.fillStyle = COLORS.k; // dark hair is filled in solid
          x.fill();
        } else if (part >= 1 && o.colour !== 0 && !skin(c)) {
          const [bx, by, w, h] = bounds(pts),
            k = near(c);
          if (k !== 'k' || c < '#66') {
            x.save();
            x.clip();
            x.beginPath();
            const done = clamp((shown - n) / 14 + 0.12); // the colour goes on line by line, a moment after the outline
            for (let q = -h * 0.5; q < -h * 0.5 + (w + h * 0.5) * done; q += 23) {
              x.moveTo(bx + q, by + h + 8);
              x.lineTo(bx + q + h * 0.5, by - 8);
            }
            x.strokeStyle = COLORS[k];
            x.globalAlpha *= 0.3;
            x.lineWidth = 15;
            x.stroke();
            x.restore();
          }
        }
        if (o.line !== 0) line(pts, COLORS.k, 8, o, part);
      },
      stroke: (pts, c, w, o = {}) =>
        line(pts, COLORS[c.startsWith('#') ? near(c) : 'k'], Math.min(10, Math.max(5, w * 0.7)), { ...o, closed: false }, next()),
      limb(pts, c, w) {
        const part = next();
        if (part <= 0) return;
        const p = pts.slice(0, Math.max(2, Math.ceil(pts.length * part)));
        x.lineCap = x.lineJoin = 'round';
        trace(x, p, { closed: false });
        x.strokeStyle = COLORS.k;
        x.lineWidth = w + 10;
        x.stroke();
        x.strokeStyle = '#fbfbf8';
        x.lineWidth = w - 4;
        x.stroke();
        const k = near(c);
        if (k !== 'k' && !skin(c)) {
          x.strokeStyle = COLORS[k];
          x.globalAlpha *= 0.28;
          x.lineWidth = w - 8;
          x.stroke();
          x.globalAlpha /= 0.28;
        }
      },
      mark(pts) {
        if (next() <= 0) return;
        trace(x, pts);
        x.fillStyle = COLORS.k;
        x.fill();
      },
    };
    return pen;
  },
};
Object.assign(pens, morePens({ trace, bounds, tint, rgb, wobble, move }));
