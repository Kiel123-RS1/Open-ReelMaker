import { seq, tiles, on, put, line } from './_parts.js';

export default {
  name: 'Spray',
  author: 'Kiel',
  about: 'Sprayed letters with a soft edge. Paint gathers at the bottom and starts to run.',
  fonts: ['Knewave'],
  words: 2,
  colors: { paint: '#ff3d81', shine: '#ffe14a', edge: '#160a14' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    tiles(s, { family: 'Knewave', size: 176, px: 20, py: 10, gap: 24, row: 24 }).forEach((b) => {
      if (b.f < 0) return;
      const k = seq(b.f, [0.3, 0.62, 0.86, 1]),
        ink = (card.index + b.i) % 2 ? colors.shine : colors.paint;
      on(ctx, b, () => {
        kit.font('Knewave', b.size);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-b.W / 2 - 60, -b.H, (b.W + 120) * k, b.H * 2.4);
        ctx.clip();
        ctx.save();
        ctx.shadowColor = ink;
        ctx.shadowBlur = 46 * ctx.getTransform().a;
        put(ctx, b.text, b.size, { edge: colors.edge, width: b.size * 0.17 });
        ctx.restore();
        put(ctx, b.text, b.size, { fill: ink });
        for (let q = 0; q < 34; q++) {
          ctx.fillStyle = ink;
          ctx.globalAlpha = 0.7;
          const r = 2 + kit.rand(b.w.n, q, 'r') * 6;
          ctx.beginPath();
          ctx.arc((kit.rand(b.w.n, q) - 0.5) * (b.W + 110), (kit.rand(b.w.n, q, 'y') - 0.5) * (b.H + 70), r, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        const w = ctx.measureText(b.text).width;
        for (let q = 0; q < 3; q++) {
          const x = (kit.rand(b.w.n, q, 'd') - 0.5) * w * 0.8,
            long = Math.min(1, Math.max(0, (t - b.w.start - 0.15 - q * 0.1) * 1.4)) * (40 + kit.rand(b.w.n, q, 'l') * 70);
          if (long < 4) continue;
          line(ctx, [[x, b.size * 0.26], [x, b.size * 0.3 + long]], ink, 9);
          ctx.beginPath();
          ctx.arc(x, b.size * 0.3 + long, 8, 0, 7);
          ctx.fillStyle = ink;
          ctx.fill();
        }
        ctx.restore();
      }, { r: -0.05 });
    });
  },
};
