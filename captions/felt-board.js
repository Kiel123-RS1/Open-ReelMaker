import { loud, letters, box, line, SHADE } from './_parts.js';

export default {
  name: 'Felt Board',
  author: 'Kiel',
  about: 'White plastic letters pushed into a grooved black board, never perfectly level.',
  fonts: ['ArchivoNarrow'],
  words: 5,
  colors: { felt: '#1f2023', frame: '#b98a55', text: '#f7f5ef' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'ArchivoNarrow', size: 124, max: 740, text: loud, leading: 1.12 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 130,
      H = l.rows.length * l.leading + 100;
    box(ctx, W, H, 8, SHADE, -W / 2 + 6, -H / 2 + 12);
    box(ctx, W, H, 8, colors.frame);
    box(ctx, W - 40, H - 40, 2, colors.felt);
    for (let y = -H / 2 + 30; y < H / 2 - 22; y += 14) line(ctx, [[-W / 2 + 22, y], [W / 2 - 22, y]], 'rgba(0,0,0,.5)', 4);
    kit.font('ArchivoNarrow', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y);
      for (const c of letters(ctx, b.text)) {
        const q = f * 1.5 - c.i;
        if (q < 0) continue;
        ctx.save();
        ctx.translate(c.x, (kit.rand(b.word.n, c.i, 'y') - 0.5) * 7);
        ctx.rotate((kit.rand(b.word.n, c.i) - 0.5) * 0.11);
        const k = q < 1.5 ? 1.16 : 1;
        ctx.scale(k, k);
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        ctx.fillText(c.c, -c.w / 2 + 3, 5);
        ctx.fillStyle = colors.text;
        ctx.fillText(c.c, -c.w / 2, 0);
        ctx.restore();
      }
      ctx.restore();
    });
  },
};
