// Small helpers the caption styles share. A file that starts with _ is never loaded as a style.
export const bare = (w) => w.text.replace(/[,.;:]+$/, '');
export const loud = (w) => bare(w).toUpperCase();
// A value per frame since something happened; the last one holds. Hand-picked numbers move better than a formula.
export const seq = (f, list) => list[Math.min(Math.max(0, Math.floor(f)), list.length - 1)];

// Gives every word its own object with padding around it, set in centred rows.
// Each box has its middle (x, y), size (W, H), the letters' size, and f: frames since the word was said (below 0: not yet).
export function tiles({ card, t, kit }, { family, size, weight = '', px = 40, py = 22, gap = 22, row = 20, max = 880, min = 0, text = bare, words = card.words }) {
  const wide = (s) =>
      words.map((w) => {
        kit.font(family, s, weight);
        return Math.max(min, kit.width(text(w)) + px * 2);
      }),
    most = Math.max(...wide(size));
  if (most > max) size *= (max - px * 2) / (most - px * 2);
  const W = wide(size),
    H = size * 0.92 + py * 2,
    rows = [[]];
  let x = 0;
  words.forEach((w, i) => {
    if (x && x + W[i] > max) {
      rows.push([]);
      x = 0;
    }
    rows.at(-1).push(i);
    x += W[i] + gap;
  });
  const now = kit.now(card, t),
    out = [];
  rows.forEach((r, k) => {
    let at = -(r.reduce((a, i) => a + W[i] + gap, -gap) / 2);
    for (const i of r) {
      const w = words[i];
      out.push({ w, i, row: k, rows: rows.length, text: text(w), x: at + W[i] / 2, y: (k - (rows.length - 1) / 2) * (H + row), W: W[i], H, size, f: kit.frames(t, w.start), now: w === card.words[now] });
      at += W[i] + gap;
    }
  });
  return out;
}
// Draws with (0,0) in the middle of a box, moved, turned or squashed.
export function on(ctx, b, run, { r = 0, k = 1, kx = k, ky = k, dx = 0, dy = 0, a = 1 } = {}) {
  ctx.save();
  ctx.translate(b.x + dx, b.y + dy);
  if (r) ctx.rotate(r);
  if (kx !== 1 || ky !== 1) ctx.scale(kx || 0.001, ky || 0.001);
  if (a !== 1) ctx.globalAlpha *= a;
  run(b);
  ctx.restore();
}
// The word, centred on (0,0).
export function put(ctx, text, size, { fill, edge, width = size * 0.16, x = 0, y = 0 } = {}) {
  const w = ctx.measureText(text).width;
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x - w / 2, y + size * 0.35);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillText(text, x - w / 2, y + size * 0.35);
  }
}
// Each letter of a word with its middle, measured from the word's middle.
export function letters(ctx, text, gap = 0) {
  const list = [...text],
    w = list.map((c) => ctx.measureText(c).width + gap);
  let x = -w.reduce((a, b) => a + b, 0) / 2;
  return list.map((c, i) => {
    const o = { c, i, x: x + w[i] / 2, w: w[i] };
    x += w[i];
    return o;
  });
}
export const box = (ctx, W, H, r, fill, x = -W / 2, y = -H / 2) => {
  ctx.beginPath();
  ctx.roundRect(x, y, W, H, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
};
export const line = (ctx, pts, stroke, width) => {
  ctx.beginPath();
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
};
// A swing that dies down by itself, like something that was just hung up.
export const swing = (t, since, { speed = 8, calm = 2.2 } = {}) => (t < since ? 0 : Math.exp(-(t - since) * calm) * Math.cos((t - since) * speed));
export const SHADE = 'rgba(0,0,0,.32)';
