import { bare, loud, seq, on, put } from './_parts.js';

export default {
  name: 'Sweets',
  author: 'Kiel',
  about: 'Pastel sugar hearts with a pressed message roll in and settle.',
  fonts: ['Rubik'],
  words: 3,
  colors: { a: '#ffc2d9', b: '#fff0a5', c: '#bfe8d4', d: '#d5cdf5', ink: '#d6336c' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      long = card.words.map((w) => Math.max(5, bare(w).length)),
      sum = long.reduce((a, b) => a + b, 0),
      all = Math.min(900, n * 420);
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start);
      if (f < 0) return;
      const W = (all * long[i]) / sum - 8,
        H = Math.min(300, W * 0.9),
        x = -all / 2 + (all * (long.slice(0, i).reduce((a, b) => a + b, 0) + long[i] / 2)) / sum,
        text = loud(w),
        size = kit.fit(text, 'Rubik', W * 0.72, 104);
      on(ctx, { x, y: i % 2 ? 22 : -18 }, () => {
        const heart = (dx, dy, fill) => {
          ctx.beginPath();
          ctx.moveTo(dx, H * 0.5 + dy);
          ctx.bezierCurveTo(-W * 0.2 + dx, H * 0.36 + dy, -W * 0.52 + dx, H * 0.1 + dy, -W * 0.5 + dx, -H * 0.18 + dy);
          ctx.bezierCurveTo(-W * 0.48 + dx, -H * 0.5 + dy, -W * 0.14 + dx, -H * 0.54 + dy, dx, -H * 0.3 + dy);
          ctx.bezierCurveTo(W * 0.14 + dx, -H * 0.54 + dy, W * 0.48 + dx, -H * 0.5 + dy, W * 0.5 + dx, -H * 0.18 + dy);
          ctx.bezierCurveTo(W * 0.52 + dx, H * 0.1 + dy, W * 0.2 + dx, H * 0.36 + dy, dx, H * 0.5 + dy);
          ctx.fillStyle = fill;
          ctx.fill();
        };
        const c = [colors.a, colors.b, colors.c, colors.d][(card.index + i) % 4];
        heart(3, 16, 'rgba(60,20,40,.35)');
        heart(0, 7, 'rgba(255,255,255,1)');
        heart(0, 0, c);
        kit.font('Rubik', size);
        put(ctx, text, size, { fill: 'rgba(255,255,255,.9)', y: -H * 0.07 + 4 });
        put(ctx, text, size, { fill: colors.ink, y: -H * 0.07 });
      }, { dx: seq(f, [-240, -130, -50, 12, 0]), r: seq(f, [-1.5, -0.8, -0.3, 0.08, 0]) + (kit.rand(w.n) - 0.5) * 0.16 });
    });
  },
};
