import { seq, tiles, on, put } from './_parts.js';

export default {
  name: 'Brush',
  author: 'Kiel',
  about: 'One loaded brushstroke sweeps in and the word is knocked out of the wet paint.',
  fonts: ['Knewave'],
  words: 2,
  colors: { a: '#e4572e', b: '#2e86ab', text: '#ffffff' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    tiles(s, { family: 'Knewave', size: 146, px: 96, py: 26, gap: 0, row: 6 }).forEach((b) => {
      const f = b.f + 2;
      if (f < 0) return;
      const k = seq(f, [0.12, 0.4, 0.72, 0.93, 1]),
        ink = (card.index + b.i) % 2 ? colors.b : colors.a;
      on(ctx, b, () => {
        for (let q = 0; q < 17; q++) {
          const y = -b.H / 2 + 14 + (q * (b.H - 28)) / 16,
            edge = 1 - Math.abs(q - 8) / 14,
            from = -b.W / 2 + kit.rand(b.w.n, q) * 34 * (1.6 - edge),
            to = b.W / 2 - kit.rand(b.w.n, q, 'e') * 92 * (1.5 - edge);
          ctx.beginPath();
          ctx.moveTo(from, y);
          ctx.quadraticCurveTo(from + ((to - from) * k) / 2, y - 14, from + (to - from) * k, y + 5);
          ctx.strokeStyle = ink;
          ctx.globalAlpha = 0.86 + kit.rand(b.w.n, q, 'a') * 0.14;
          ctx.lineWidth = 13 + kit.rand(b.w.n, q, 'w') * 9;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        if (b.f < 0) return;
        kit.font('Knewave', b.size);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-b.W / 2, -b.H, b.W * seq(b.f, [0.3, 0.7, 1]), b.H * 2);
        ctx.clip();
        put(ctx, b.text, b.size, { fill: colors.text });
        ctx.restore();
      }, { r: -0.035 });
    });
  },
};
