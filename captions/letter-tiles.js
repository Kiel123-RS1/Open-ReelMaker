import { loud, seq, put, box } from './_parts.js';

export default {
  name: 'Letter Tiles',
  author: 'Kiel',
  about: 'Small wooden tiles are set down on a rack, one letter at a time.',
  fonts: ['Archivo'],
  words: 3,
  colors: { wood: '#ead2a0', side: '#b48a4e', ink: '#2c1c0c', rack: '#7a4a22' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length;
    card.words.forEach((w, r) => {
      const text = [...loud(w)],
        S = Math.min(122, 860 / text.length),
        y = (r - (n - 1) / 2) * 168,
        f = kit.frames(t, w.start),
        W = Math.max(5, text.length) * S + 40;
      if (f < 0) return;
      text.forEach((c, i) => {
        const q = f - i;
        if (q < 0) return;
        ctx.save();
        ctx.translate((i - (text.length - 1) / 2) * S, y + seq(q, [-46, -14, 0]));
        ctx.rotate((kit.rand(w.n, i) - 0.5) * 0.07);
        const k = S * 0.94;
        box(ctx, k, k, S * 0.1, colors.side, -k / 2, -k / 2 + S * 0.08);
        box(ctx, k, k, S * 0.1, colors.wood);
        kit.font('Archivo', S * 0.72);
        put(ctx, c, S * 0.72, { fill: colors.ink });
        ctx.restore();
      });
      box(ctx, W, 26, 6, colors.rack, -W / 2, y + S / 2 - 2);
      box(ctx, W, 8, 4, 'rgba(255,220,160,.35)', -W / 2, y + S / 2 - 2);
    });
  },
};
