import { loud, seq, put, box, SHADE } from './_parts.js';

export default {
  name: 'Toy Blocks',
  author: 'Kiel',
  about: 'Painted cubes tumble end over end and stop with the right letter facing out.',
  fonts: ['Chango'],
  words: 1,
  colors: { a: '#e63946', b: '#2a9d8f', c: '#f4a261', d: '#457b9d', wood: '#f3dfb7' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const text = [...loud(card.words[0])],
      S = Math.min(186, 870 / text.length),
      f = kit.frames(t, card.words[0].start);
    if (f < 0) return;
    text.forEach((c, i) => {
      const q = f - i * 1.2;
      if (q < 0) return;
      const roll = seq(q, [1.5, 0.95, 0.45, -0.1, 0.05, 0]),
        ink = [colors.a, colors.b, colors.c, colors.d][(i + card.index) % 4];
      ctx.save();
      ctx.translate((i - (text.length - 1) / 2) * (S + 3) + roll * S * 0.7, -Math.abs(Math.sin(roll * 2)) * S * 0.24);
      ctx.rotate(roll);
      const k = S * 0.94;
      box(ctx, k, k, S * 0.1, SHADE, -k / 2 + 6, -k / 2 + 11);
      box(ctx, k, k, S * 0.1, colors.wood);
      box(ctx, k * 0.82, k * 0.82, S * 0.05, ink);
      box(ctx, k * 0.7, k * 0.7, S * 0.03, colors.wood);
      kit.font('Chango', S * 0.52);
      put(ctx, c, S * 0.52, { fill: ink });
      ctx.restore();
    });
  },
};
