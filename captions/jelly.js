import { tiles, put } from './_parts.js';

export default {
  name: 'Jelly',
  author: 'Kiel',
  about: 'Every word lands flat, springs up too tall and wobbles until it is still.',
  fonts: ['Chango'],
  words: 2,
  colors: { text: '#ff7ab8', shine: '#ffd9ec', edge: '#4a1030' },
  draw(s) {
    const { ctx, colors, kit } = s;
    tiles(s, { family: 'Chango', size: 150, px: 14, py: 6, row: 14 }).forEach((b) => {
      if (b.f < 0) return;
      const q = 1 - 0.55 * Math.exp(-b.f * 0.17) * Math.cos(b.f * 0.75);
      kit.font('Chango', b.size);
      ctx.save();
      ctx.translate(b.x, b.y + b.H / 2);
      ctx.scale(1 + (1 - q) * 0.35, q);
      ctx.translate(0, -b.H / 2);
      put(ctx, b.text, b.size, { fill: colors.text, edge: colors.edge, width: 30 });
      ctx.save();
      ctx.beginPath();
      ctx.rect(-b.W / 2, -b.size * 0.4, b.W, b.size * 0.2);
      ctx.clip();
      put(ctx, b.text, b.size, { fill: colors.shine });
      ctx.restore();
      ctx.restore();
    });
  },
};
