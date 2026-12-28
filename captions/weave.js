import { loud, on, box, SHADE } from './_parts.js';

export default {
  name: 'Weave',
  author: 'Kiel',
  about: 'Letters are woven into a palm mat, strip by strip, as each word is said.',
  fonts: ['Silkscreen'],
  words: 2,
  colors: { straw: '#e7c582', dark: '#cfa45c', a: '#b3202a', b: '#1f5c4d' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      list = card.words.map((w) => {
        const text = loud(w);
        kit.font('Silkscreen', 8);
        const w0 = Math.max(4, Math.ceil(kit.width(text)) + 2),
          px = kit.pixels(`weave${text}`, w0, 10, (g) => {
            g.font = '8px "Silkscreen"';
            g.textBaseline = 'alphabetic';
            g.fillStyle = '#000';
            g.fillText(text, 1, 8);
          });
        return { w, px, w0 };
      }),
      cols = Math.max(26, ...list.map((q) => q.w0)) + 4,
      S = Math.min(21, 880 / cols),
      rows = n * 10 + 3;
    box(ctx, cols * S, rows * S, 2, SHADE, (-cols * S) / 2 + 6, (-rows * S) / 2 + 11);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const r = Math.min(n - 1, Math.floor((y - 1) / 10)),
          b = list[Math.max(0, r)],
          off = Math.floor((cols - b.w0) / 2),
          yy = y - 1 - r * 10,
          inside = y > 0 && yy >= 0 && yy < 10 && x >= off && x < off + b.w0 && b.px.data[(yy * b.w0 + (x - off)) * 4 + 3] > 110,
          on = inside && kit.frames(t, b.w.start) * 5 >= x - off,
          rim = y === 0 || y === rows - 1 || x === 0 || x === cols - 1,
          over = (x + y) % 2;
        ctx.fillStyle = on ? ((card.index + r) % 2 ? colors.b : colors.a) : rim ? colors.b : over ? colors.straw : colors.dark;
        const X = (x - cols / 2) * S,
          Y = (y - rows / 2) * S;
        ctx.fillRect(X, Y, S + 0.6, S + 0.6);
        ctx.fillStyle = 'rgba(70,35,5,.16)';
        if (over) ctx.fillRect(X, Y + S * 0.82, S, S * 0.18);
        else ctx.fillRect(X + S * 0.82, Y, S * 0.18, S);
      }
  },
};
