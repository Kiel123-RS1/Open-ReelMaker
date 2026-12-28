import { seq, tiles, letters } from './_parts.js';

export default {
  name: 'Fridge Magnets',
  author: 'Kiel',
  about: 'Chunky plastic letters that jump the last bit and click onto the door.',
  fonts: ['LilitaOne'],
  words: 2,
  colors: { a: '#ef3e36', b: '#17bebb', c: '#ffc914', d: '#2e282a', e: '#76b041' },
  draw(s) {
    const { ctx, colors, kit } = s;
    const list = tiles(s, { family: 'LilitaOne', size: 176, px: 24, py: 6, gap: 14, row: 0 }),
      inks = [colors.a, colors.b, colors.c, colors.e];
    list.forEach((b) => {
      if (b.f < 0) return;
      ctx.save();
      ctx.translate(b.x, b.y);
      kit.font('LilitaOne', b.size);
      for (const c of letters(ctx, b.text, 6)) {
        const q = b.f - c.i;
        if (q < 0) continue;
        const k = seq(q, [1.35, 1.22, 0.94, 1.02, 1]);
        ctx.save();
        ctx.translate(c.x, (kit.rand(b.w.n, c.i, 'y') - 0.5) * 26);
        ctx.rotate((kit.rand(b.w.n, c.i) - 0.5) * 0.34);
        ctx.scale(k, k);
        const lift = q < 2 ? 22 : 7;
        ctx.lineJoin = 'round';
        ctx.lineWidth = b.size * 0.13;
        ctx.strokeStyle = ctx.fillStyle = 'rgba(0,0,0,.3)';
        ctx.strokeText(c.c, -c.w / 2 + lift * 0.5, b.size * 0.35 + lift);
        const ink = inks[(b.w.n * 3 + c.i) % 4];
        ctx.strokeStyle = ctx.fillStyle = ink;
        ctx.strokeText(c.c, -c.w / 2, b.size * 0.35);
        ctx.fillText(c.c, -c.w / 2, b.size * 0.35);
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.lineWidth = b.size * 0.03;
        ctx.strokeText(c.c, -c.w / 2 - 3, b.size * 0.35 - 4);
        ctx.restore();
      }
      ctx.restore();
    });
  },
};
