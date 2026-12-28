import { loud, seq, tiles, on, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Shutter',
  author: 'Kiel',
  about: 'Steel shop shutters rattle down with the word painted across the slats.',
  fonts: ['Saira Stencil One'],
  words: 2,
  colors: { steel: '#8b98a3', dark: '#5f6b75', paint: '#ffffff', box: '#3a434a' },
  draw(s) {
    const { ctx, colors, kit } = s;
    tiles(s, { family: 'Saira Stencil One', size: 142, px: 56, py: 44, gap: 20, row: 34, text: loud }).forEach((b) => {
      const f = b.f + 2;
      if (f < 0) return;
      const k = seq(f, [0.2, 0.42, 0.5, 0.74, 0.8, 1, 0.97, 1]);
      on(ctx, b, () => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-b.W / 2 - 10, -b.H / 2, b.W + 30, b.H * k + 12);
        ctx.clip();
        ctx.translate(0, -b.H * (1 - k));
        box(ctx, b.W, b.H, 0, SHADE, -b.W / 2 + 6, -b.H / 2 + 10);
        for (let y = -b.H / 2; y < b.H / 2; y += 26) {
          const g = ctx.createLinearGradient(0, y, 0, y + 26);
          g.addColorStop(0, colors.steel);
          g.addColorStop(0.75, colors.steel);
          g.addColorStop(1, colors.dark);
          ctx.fillStyle = g;
          ctx.fillRect(-b.W / 2, y, b.W, Math.min(26.5, b.H / 2 - y));
        }
        kit.font('Saira Stencil One', b.size);
        put(ctx, b.text, b.size, { fill: colors.paint });
        for (let y = -b.H / 2 + 23; y < b.H / 2; y += 26) line(ctx, [[-b.W / 2, y], [b.W / 2, y]], 'rgba(30,38,45,.32)', 4);
        ctx.restore();
        box(ctx, b.W + 26, 30, 6, colors.box, -b.W / 2 - 13, -b.H / 2 - 22);
      });
    });
  },
};
