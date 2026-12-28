import { loud, seq, box } from './_parts.js';

export default {
  name: 'Crossword',
  author: 'Kiel',
  about: 'Pencilled capitals fill the white squares of a crossword, one square at a time.',
  fonts: ['SpecialElite'],
  words: 3,
  colors: { square: '#fffdf6', black: '#16161a', ink: '#2a3560' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const words = card.words.map((w) => ({ w, text: loud(w).replace(/[^\p{L}\p{N}]/gu, '') || '?' })),
      cols = Math.max(9, ...words.map((w) => w.text.length)),
      S = Math.min(104, 880 / cols),
      rows = words.length;
    box(ctx, cols * S + 14, rows * S + 14, 0, colors.black);
    words.forEach(({ w, text }, r) => {
      const from = Math.floor((cols - text.length) * kit.rand(card.index, r));
      for (let c = 0; c < cols; c++) {
        const inside = c >= from && c < from + text.length,
          x = (c - cols / 2) * S,
          y = (r - rows / 2) * S;
        if (!inside && (kit.rand(card.index, r, c) > 0.45 || c === from - 1 || c === from + text.length)) continue;
        ctx.fillStyle = colors.square;
        ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
        if (c === from) {
          kit.font('SpecialElite', S * 0.24);
          ctx.fillStyle = colors.black;
          ctx.fillText(w.n + 1, x + 7, y + S * 0.27);
        }
        const i = c - from,
          f = kit.frames(t, w.start) - i;
        if (!inside || f < 0) continue;
        kit.font('SpecialElite', S * 0.84);
        ctx.fillStyle = colors.ink;
        ctx.globalAlpha = seq(f, [0.5, 1]);
        ctx.fillText(text[i], x + S / 2 - kit.width(text[i]) / 2 + (kit.rand(r, c, 'j') - 0.5) * 8, y + S * 0.83);
        ctx.globalAlpha = 1;
      }
    });
  },
};
