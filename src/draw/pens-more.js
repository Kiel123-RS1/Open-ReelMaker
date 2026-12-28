// More ways to put the same drawing on the page. What a pen has to do is explained in pens.js.
import { rng } from './maths.js';

export const morePens = ({ trace, bounds, tint, rgb, wobble, move }) => {
  const light = (c) => {
      const [r, g, b] = c[0] === '#' ? rgb(c) : [120, 110, 110];
      return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    },
    hex = (c) => (c[0] === '#' ? c : '#6a5c60'),
    vivid = (c, much = 1.5, lift = 0) => {
      const [r, g, b] = rgb(hex(c)),
        m = (r + g + b) / 3,
        q = (v) => Math.round(Math.min(255, Math.max(0, m + (v - m) * much + lift)));
      return `rgb(${q(r)},${q(g)},${q(b)})`;
    },
    line = (x, pts, c, w, o = {}) => {
      trace(x, pts, o);
      x.strokeStyle = c;
      x.lineWidth = w;
      x.lineCap = x.lineJoin = 'round';
      x.stroke();
    };
  // Paper is cut with scissors: long straight snips instead of smooth curves.
  const snip = (pts) => {
    if (pts.length < 9) return pts;
    const n = Math.max(7, Math.round(pts.length * 0.62)),
      r = rng('cut' + pts.length + Math.round(bounds(pts)[2]));
    return Array.from({ length: n }, (_, i) => {
      const [a, b] = pts[Math.floor((i / n) * pts.length)];
      return [a + (r() - 0.5) * 3, b + (r() - 0.5) * 3];
    });
  };
  return {
    // Coloured paper, cut and laid down in layers. Every piece throws a small shadow on the one below.
    paper: (x) => {
      const lift = (d, run) => {
        x.save();
        x.shadowColor = 'rgba(30,16,30,.45)';
        x.shadowBlur = 9;
        x.shadowOffsetX = d * 0.6;
        x.shadowOffsetY = d;
        run();
        x.restore();
      };
      return {
        look: 'paper',
        shape(pts, c, o = {}) {
          const p = o.flat ? pts : snip(pts);
          trace(x, p, { ...o, smooth: false });
          x.fillStyle = c;
          if (o.flat) return x.fill();
          lift(9, () => x.fill());
          x.save();
          x.clip();
          x.globalAlpha *= 0.55;
          line(x, move(p, 2, 3), 'rgba(255,255,255,.55)', 5, { smooth: false });
          x.restore();
        },
        stroke(pts, c, w, o = {}) {
          lift(4, () => line(x, pts, hex(c), w, { closed: false, ...o, smooth: false }));
        },
        limb(pts, c, w) {
          trace(x, pts, { closed: false });
          x.lineCap = 'butt';
          x.lineJoin = 'bevel';
          x.strokeStyle = c;
          x.lineWidth = w + 6;
          lift(8, () => x.stroke());
          if (pts.length > 2 && w > 20) {
            const m = pts[Math.floor(pts.length / 2)];
            x.fillStyle = tint(hex(c), -0.4);
            x.beginPath();
            x.arc(m[0], m[1], 6, 0, 7);
            x.fill();
          }
        },
        mark(pts, c = '#2a1a26') {
          trace(x, pts, { smooth: pts.length > 6 });
          x.fillStyle = c;
          x.fill();
        },
      };
    },

    // Thick matt paint, no outlines. A second, darker stroke makes the shaded side.
    gouache: (x, { turn = 0 } = {}) => ({
      look: 'gouache',
      shape(pts, c, o = {}) {
        trace(x, pts, o);
        x.fillStyle = c;
        x.fill();
        if (o.flat) return;
        const [bx, by, w, h] = bounds(pts),
          r = rng(c + pts.length);
        x.save();
        x.clip();
        trace(x, move(pts, Math.min(40, w * 0.3), Math.min(30, h * 0.16)), o);
        x.fillStyle = tint(hex(c), -0.2);
        x.globalAlpha *= 0.85;
        x.beginPath();
        x.moveTo(bx + w * 0.62, by - 5);
        x.quadraticCurveTo(bx + w * (0.5 + r() * 0.2), by + h * 0.55, bx + w * 0.3, by + h + 5);
        x.lineTo(bx + w + 5, by + h + 5);
        x.lineTo(bx + w + 5, by - 5);
        x.fill();
        // dry brush marks where the brush lifted off
        x.lineCap = 'round';
        for (let i = 0; i < Math.min(9, 2 + (w * h) / 9000); i++) {
          const a = bx + w * (0.1 + r() * 0.5),
            b = by + h * r();
          x.strokeStyle = r() > 0.5 ? tint(hex(c), 0.2) : tint(hex(c), -0.1);
          x.globalAlpha = 0.35;
          x.lineWidth = 3 + r() * 6;
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(a + w * 0.2, b + (r() - 0.5) * 10);
          x.stroke();
        }
        x.restore();
      },
      stroke: (pts, c, w, o = {}) => line(x, wobble(pts, turn, 1.5), hex(c), w, { closed: false, ...o }),
      limb(pts, c, w) {
        line(x, pts, tint(hex(c), -0.2), w + 6, { closed: false });
        line(x, move(pts, -w * 0.13, -w * 0.05), c, w * 0.8, { closed: false });
      },
      mark(pts, c = '#33222c') {
        trace(x, pts);
        x.fillStyle = c;
        x.fill();
      },
    }),

    // Watercolour: pale washes that pool at the edges and don't quite reach the pencil line.
    watercolour: (x, { turn = 0 } = {}) => ({
      look: 'watercolour',
      shape(pts, c, o = {}) {
        const [bx, by, w, h] = bounds(pts),
          r = rng(c + pts.length + Math.round(w)),
          l = light(c),
          soft = tint(hex(c), 0.1 + l * 0.32, [255, 252, 244]);
        trace(x, pts, o);
        x.fillStyle = '#fffdf6';
        x.globalAlpha *= o.flat ? 0 : 1;
        x.fill();
        x.globalAlpha = 1;
        x.save();
        if (!o.flat) x.clip();
        const g = x.createLinearGradient(bx, by, bx + w * (r() - 0.2), by + h);
        g.addColorStop(0, soft);
        g.addColorStop(0.55, tint(hex(c), 0.02 + l * 0.12, [255, 252, 244]));
        g.addColorStop(1, hex(c));
        x.globalAlpha = 0.95 - l * 0.14;
        trace(x, o.flat ? pts : move(pts, (r() - 0.5) * 8, (r() - 0.5) * 8), o);
        x.fillStyle = g;
        x.fill();
        if (!o.flat) {
          // a bloom where wet paint ran back into drier paint
          const a = bx + w * (0.25 + r() * 0.5),
            b = by + h * (0.25 + r() * 0.5),
            q = Math.min(w, h, 420) * (0.3 + r() * 0.3),
            bloom = x.createRadialGradient(a, b, 0, a, b, Math.max(8, q));
          bloom.addColorStop(0, 'rgba(255,253,246,.34)');
          bloom.addColorStop(0.75, 'rgba(255,253,246,.1)');
          bloom.addColorStop(0.93, 'rgba(60,40,50,.05)');
          bloom.addColorStop(1, 'rgba(255,253,246,0)');
          x.fillStyle = bloom;
          x.save();
          x.translate(a, b);
          x.rotate(r() * 3);
          x.scale(1, 0.45 + r() * 0.4);
          x.translate(-a, -b);
          if (this.part !== 'head') x.fillRect(a - q * 1.1, b - q * 1.1, q * 2.2, q * 2.2);
          x.restore();
          x.globalAlpha = 0.5;
          line(x, pts, tint(hex(c), -0.28), 9, o);
        }
        x.restore();
        if (o.line !== 0 && !o.flat) {
          x.save();
          x.globalAlpha = 0.62;
          line(x, wobble(pts, turn, 3), '#4a3f4a', 3, o);
          x.restore();
        }
      },
      stroke(pts, c, w, o = {}) {
        x.save();
        x.globalAlpha *= 0.75;
        line(x, pts, hex(c), Math.max(4, w * 0.9), { closed: false, ...o });
        x.restore();
      },
      limb(pts, c, w) {
        line(x, pts, '#fffdf6', w + 4, { closed: false });
        x.save();
        x.globalAlpha = 0.8;
        line(x, pts, tint(hex(c), -0.18), w + 5, { closed: false });
        line(x, move(pts, -1, -1), tint(hex(c), 0.14, [255, 252, 244]), w - 3, { closed: false });
        x.restore();
      },
      mark(pts, c = '#3a2f3a') {
        trace(x, pts);
        x.fillStyle = c;
        x.fill();
      },
    }),

    // Carved into a block and printed in black, with one red block on top.
    woodcut: (x) => {
      const INK = '#171310',
        PAPER = '#efe3c8',
        RED = '#b9301f',
        red = (c) => {
          const [r, g, b] = rgb(hex(c));
          return r > 172 && g < 112 && b < 100 && r - g > 84;
        };
      return {
        look: 'woodcut',
        shape(pts, c, o = {}) {
          const l = light(c),
            [bx, by, w, h] = bounds(pts),
            r = rng(pts.length + c),
            r2 = red(c);
          trace(x, pts, { ...o });
          x.fillStyle = r2 ? RED : l < 0.36 ? INK : PAPER;
          x.fill();
          x.save();
          x.clip();
          // the gouge follows the shape: long cuts, thin at the ends
          const gap = r2 ? 24 : l < 0.36 ? 22 : 9 + l * 24;
          x.fillStyle = l < 0.36 && !r2 ? PAPER : INK;
          const from = this.part === 'head' ? (l < 0.36 ? 0.5 : 0.78) : l < 0.36 || r2 ? 0.5 : l > 0.82 ? 0.72 : 0.36;
          for (let y = by + gap * r(); y < by + h; y += gap) {
            const a = bx + w * (from + (r() - 0.5) * 0.16),
              b = bx + w * (1.02 - (l < 0.36 ? 0.06 : 0)),
              m = gap * (l < 0.36 ? 0.13 : 0.24);
            if (b - a < 10) continue;
            x.beginPath();
            x.moveTo(a, y);
            x.quadraticCurveTo((a + b) / 2, y - m + 6, b, y + 5);
            x.quadraticCurveTo((a + b) / 2, y + m + 6, a, y);
            x.fill();
          }
          x.restore();
          if (o.line !== 0 && !o.flat) line(x, snip(pts), INK, 9, { ...o, smooth: false });
        },
        stroke: (pts, c, w, o = {}) => line(x, pts, light(c) > 0.7 ? PAPER : INK, Math.max(5, w), { closed: false, ...o }),
        limb(pts, c, w) {
          line(x, pts, INK, w + 13, { closed: false });
          line(x, pts, red(c) ? RED : light(c) < 0.36 ? INK : PAPER, w - 1, { closed: false });
          x.save();
          x.setLineDash([3, 11]);
          x.lineCap = 'butt';
          trace(x, move(pts, w * 0.24, 0), { closed: false });
          x.strokeStyle = light(c) < 0.36 && !red(c) ? PAPER : INK;
          x.lineWidth = w * 0.3;
          x.stroke();
          x.restore();
        },
        mark(pts) {
          trace(x, pts);
          x.fillStyle = INK;
          x.fill();
        },
      };
    },

    // Bent glass tubes on a dark wall. A shape is only its outline; its own colour lights the inside a little.
    neon: (x) => {
      const glow = (pts, c, w, o) => {
        const v = vivid(c, 2.4, 60);
        x.save();
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha *= 0.1;
        line(x, pts, v, w * 5.4, o);
        x.globalAlpha *= 2.2;
        line(x, pts, v, w * 2.7, o);
        x.restore();
        line(x, pts, v, w * 1.25, o);
        line(x, pts, '#fffaf4', w * 0.42, o);
      };
      return {
        look: 'neon',
        shape(pts, c, o = {}) {
          trace(x, pts, o);
          x.fillStyle = tint(hex(c), -0.86, [10, 7, 22]);
          x.fill();
          const [, , w, h] = bounds(pts);
          if (o.flat || (o.line === 0 && Math.max(w, h) > 460)) return; // walls and floors stay dark
          glow(pts, c, o.line === 0 ? 4 : 7, o);
        },
        stroke: (pts, c, w, o = {}) => glow(pts, c, Math.min(7, Math.max(4, w * 0.5)), { closed: false, ...o }),
        limb(pts, c, w) {
          line(x, pts, vivid(c, 2.2, 50), w + 9, { closed: false });
          line(x, pts, tint(hex(c), -0.86, [10, 7, 22]), w - 3, { closed: false });
        },
        mark(pts) {
          trace(x, pts);
          x.fillStyle = '#fff6e0';
          x.fill();
        },
      };
    },

    // Coloured glass and black lead, with daylight behind it.
    glass: (x) => ({
      look: 'glass',
      shape(pts, c, o = {}) {
        const [bx, by, w, h] = bounds(pts),
          r = rng(c + pts.length + Math.round(w)),
          v = vivid(c, 1.7, 18);
        trace(x, pts, o);
        x.fillStyle = v;
        x.fill();
        x.save();
        x.clip();
        // big panes are made of smaller pieces, each a little lighter or darker
        const n = this.part ? 0 : o.flat ? 14 : Math.min(9, Math.floor((w * h) / 14000)); // never across a face
        for (let i = 0; i < n; i++) {
          const a = bx + r() * w,
            b = by + r() * h,
            q = Math.max(w, h) * (0.2 + r() * 0.3),
            t = r() * 6;
          x.beginPath();
          for (let k = 0; k < 4; k++) x.lineTo(a + Math.cos(t + k * 1.6) * q, b + Math.sin(t + k * 1.6) * q);
          x.closePath();
          x.fillStyle = r() > 0.5 ? 'rgba(255,255,240,.2)' : 'rgba(20,10,60,.16)';
          x.fill();
          x.strokeStyle = 'rgba(18,14,20,.92)';
          x.lineWidth = 6;
          if (w > 150) x.stroke();
        }
        const g = x.createRadialGradient(bx + w * 0.4, by + h * 0.35, 0, bx + w * 0.4, by + h * 0.35, Math.max(w, h) * 0.8);
        g.addColorStop(0, 'rgba(255,250,215,.42)');
        g.addColorStop(1, 'rgba(255,250,215,0)');
        x.fillStyle = g;
        x.fillRect(bx, by, w, h);
        x.restore();
        if (o.flat || o.line === 0) return;
        line(x, pts, '#141017', 13, o);
        line(x, move(pts, -1.5, -2), 'rgba(150,150,170,.55)', 2.5, o);
      },
      stroke: (pts, c, w, o = {}) => line(x, pts, '#141017', Math.max(7, w), { closed: false, ...o }),
      limb(pts, c, w) {
        line(x, pts, '#141017', w + 17, { closed: false });
        line(x, pts, vivid(c, 1.7, 18), w - 1, { closed: false });
        line(x, move(pts, -w * 0.14, -w * 0.1), 'rgba(255,250,215,.35)', w * 0.3, { closed: false });
      },
      mark(pts) {
        trace(x, pts);
        x.fillStyle = '#141017';
        x.fill();
      },
    }),

    // Chalk on a dark wall: broken outlines, colour rubbed in with the side of the stick.
    chalkline: (x, { turn = 0, board = '#24332f' } = {}) => {
      const rub = (pts, c, w, o) => {
        for (const [k, d] of [
          [0.9, []],
          [0.55, [9, 6, 3, 7]],
        ]) {
          x.save();
          x.setLineDash(d);
          x.globalAlpha *= k;
          line(x, wobble(pts, `${turn}${k}`, 4), c, w * (k > 0.8 ? 1 : 1.7), o);
          x.restore();
        }
      };
      return {
        look: 'chalk',
        shape(pts, c, o = {}) {
          trace(x, pts, o);
          x.fillStyle = o.flat ? 'rgba(0,0,0,0)' : board;
          x.fill();
          const l = light(c),
            [bx, by, w, h] = bounds(pts),
            r = rng(`${turn}${pts.length}`),
            v = vivid(c, 1.6, 62);
          x.save();
          x.clip();
          x.globalAlpha *= o.flat ? 0.2 : 0.3 + l * 0.5;
          x.strokeStyle = v;
          x.lineWidth = 12;
          x.lineCap = 'butt';
          x.beginPath();
          for (let q = -h; q < w; q += o.flat ? 26 : 15) {
            x.moveTo(bx + q + r() * 5, by + h + 6);
            x.lineTo(bx + q + h * 0.8 + r() * 5, by - 6);
          }
          x.stroke();
          x.restore();
          if (o.line !== 0 && !o.flat) rub(pts, l < 0.3 ? v : '#f6f4ea', 5, o);
        },
        stroke: (pts, c, w, o = {}) =>
          rub(pts, tint(hex(c), 0.45, [255, 255, 250]), Math.min(9, Math.max(4, w * 0.6)), { closed: false, ...o }),
        limb(pts, c, w) {
          line(x, pts, '#f6f4ea', w + 9, { closed: false });
          line(x, pts, board, w, { closed: false });
          x.save();
          x.globalAlpha *= 0.4 + light(c) * 0.4;
          x.setLineDash([7, 5]);
          x.lineCap = 'butt';
          trace(x, pts, { closed: false });
          x.strokeStyle = vivid(c, 1.6, 62);
          x.lineWidth = w;
          x.stroke();
          x.restore();
        },
        mark(pts) {
          trace(x, wobble(pts, turn, 2));
          x.fillStyle = '#f6f4ea';
          x.fill();
        },
      };
    },

    // Blown up like a pool toy: shiny, tight, with a hard highlight and a seam round the edge.
    puffy: (x) => ({
      look: 'puffy',
      shape(pts, c, o = {}) {
        const [bx, by, w, h] = bounds(pts),
          v = vivid(c, 1.45, 22);
        trace(x, pts, o);
        x.fillStyle = v;
        if (o.flat) return x.fill();
        x.save();
        x.shadowColor = 'rgba(40,20,70,.35)';
        x.shadowBlur = 24;
        x.shadowOffsetY = 14;
        x.fill();
        x.restore();
        x.save();
        x.clip();
        const g = x.createLinearGradient(bx, by, bx + w * 0.25, by + h);
        g.addColorStop(0, 'rgba(255,255,255,.5)');
        g.addColorStop(0.3, 'rgba(255,255,255,0)');
        g.addColorStop(0.7, 'rgba(60,10,90,0)');
        g.addColorStop(1, 'rgba(60,10,90,.42)');
        x.fillStyle = g;
        x.fillRect(bx, by, w, h);
        // light coming back up from the floor
        line(x, move(pts, -5, -7), 'rgba(255,225,255,.38)', 9, o);
        if (w > 46 && h > 40 && w < 420 && this.part !== 'head') {
          x.fillStyle = 'rgba(255,255,255,.82)';
          x.beginPath();
          x.ellipse(bx + w * 0.27, by + h * 0.17, Math.min(46, w * 0.14), Math.min(15, h * 0.05), -0.25, 0, 7);
          x.fill();
        }
        x.restore();
      },
      stroke(pts, c, w, o = {}) {
        line(x, pts, vivid(c, 1.4, 8), w * 1.2, { closed: false, ...o });
        line(x, move(pts, -w * 0.14, -w * 0.22), 'rgba(255,255,255,.5)', w * 0.28, { closed: false, ...o });
      },
      limb(pts, c, w) {
        const v = vivid(c, 1.45, 22);
        x.save();
        x.shadowColor = 'rgba(40,20,70,.32)';
        x.shadowBlur = 18;
        x.shadowOffsetY = 10;
        line(x, pts, v, w + 16, { closed: false });
        x.restore();
        line(x, move(pts, w * 0.18, w * 0.2), 'rgba(60,10,90,.2)', w * 0.6, { closed: false });
        line(x, move(pts, -w * 0.02, -w * 0.03), v, w * 0.8, { closed: false });
        line(x, move(pts, -w * 0.2, -w * 0.2), 'rgba(255,255,255,.62)', w * 0.18, { closed: false });
      },
      mark(pts, c = '#2a1438') {
        trace(x, pts);
        x.fillStyle = c;
        x.fill();
        const [bx, by, w, h] = bounds(pts);
        x.fillStyle = 'rgba(255,255,255,.9)';
        x.beginPath();
        x.arc(bx + w * 0.34, by + h * 0.27, Math.max(2, w * 0.2), 0, 7);
        x.fill();
      },
    }),

    // Black ink and water on rice paper. Only a few things get the red.
    brush: (x, { turn = 0 } = {}) => {
      const grey = (c) => {
          const v = Math.round(60 + light(c) * 176);
          return `rgb(${v},${v},${v + 4})`;
        },
        red = (c) => {
          const [r, g, b] = rgb(hex(c));
          return r > 165 && g < 105 && b < 105;
        },
        // a brush line: thick in the middle of the stroke, dry at the end
        swell = (pts, w, o) => {
          const all = o.closed === false ? pts : [...pts, pts[0]],
            r = rng(pts.length + 'b' + Math.round(pts[0][0] / 20));
          x.strokeStyle = '#1b1a1f';
          x.lineCap = x.lineJoin = 'round';
          const parts = Math.max(1, Math.min(6, Math.round(all.length / 4)));
          for (let k = 0; k < parts; k++) {
            const a = Math.floor((k / parts) * (all.length - 1)),
              b = Math.ceil(((k + 1) / parts) * (all.length - 1));
            trace(x, wobble(all.slice(a, b + 1), turn, 2), { closed: false, smooth: o.smooth });
            x.lineWidth = w * (0.45 + r() * 1.05);
            x.globalAlpha = 0.72 + r() * 0.28;
            x.stroke();
          }
          x.globalAlpha = 1;
        };
      return {
        look: 'brush',
        shape(pts, c, o = {}) {
          const [bx, by, w, h] = bounds(pts),
            r = rng(c + pts.length);
          trace(x, pts, o);
          if (!o.flat) {
            x.fillStyle = '#f4efe2';
            x.fill();
          }
          x.save();
          x.clip();
          const g = x.createLinearGradient(bx + w * r(), by, bx + w * r(), by + h);
          const a = red(c) ? 'rgb(186,46,32)' : grey(c);
          g.addColorStop(0, a);
          g.addColorStop(1, red(c) ? 'rgb(214,96,70)' : '#f4efe2');
          x.globalAlpha = red(c) ? 0.9 : 0.66;
          x.fillStyle = r() > 0.5 || red(c) ? g : a;
          x.fillRect(bx - 4, by - 4, w + 8, h + 8);
          x.restore();
          if (o.line !== 0 && !o.flat) swell(pts, 8, o);
        },
        stroke: (pts, c, w, o = {}) =>
          red(c)
            ? line(x, pts, '#ba2e20', w, { closed: false, ...o })
            : swell(pts, Math.max(5, w * 0.8), { closed: false, ...o }),
        limb(pts, c, w) {
          line(x, pts, '#1b1a1f', w + 9, { closed: false });
          line(x, pts, '#f4efe2', w - 1, { closed: false });
          x.save();
          x.globalAlpha = red(c) ? 0.9 : 0.6;
          line(x, pts, red(c) ? 'rgb(186,46,32)' : grey(c), w - 1, { closed: false });
          x.restore();
        },
        mark(pts) {
          trace(x, pts);
          x.fillStyle = '#1b1a1f';
          x.fill();
        },
      };
    },
  };
};
