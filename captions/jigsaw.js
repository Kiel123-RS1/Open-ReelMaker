import { seq, tiles, on, put, SHADE } from './_parts.js';

export default {
  name: 'Jigsaw',
  author: 'Kiel',
  about: 'Pieces slide together from both sides and lock, so the sentence is a finished puzzle.',
  fonts: ['RubikBold'],
  words: 3,
  colors: { a: '#ffb703', b: '#219ebc', c: '#fb8500', d: '#8ecae6', ink: '#10222e' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    const list = tiles(s, { family: 'RubikBold', size: 112, px: 62, py: 36, gap: 0, row: 0 });
    list.forEach((b) => {
      const f = b.f + 2;
      if (f < 0) return;
      const d = b.i % 2 ? 1 : -1,
        first = !list.some((q) => q.row === b.row && q.i < b.i),
        last = !list.some((q) => q.row === b.row && q.i > b.i),
        K = 24,
        path = (x, y) => {
          const L = -b.W / 2 + x,
            R = b.W / 2 + x,
            T = -b.H / 2 + y,
            B = b.H / 2 + y;
          ctx.beginPath();
          ctx.moveTo(L, T);
          ctx.lineTo(R, T);
          if (!last) ctx.arc(R + K * 0.6, y, K, Math.PI * 1.25, Math.PI * 0.75);
          ctx.lineTo(R, B);
          ctx.lineTo(L, B);
          if (!first) ctx.arc(L + K * 0.6, y, K, Math.PI * 0.75, Math.PI * 1.25, true);
          ctx.closePath();
        };
      on(ctx, b, () => {
        path(5, 11);
        ctx.fillStyle = SHADE;
        ctx.fill();
        path(0, 0);
        ctx.fillStyle = [colors.a, colors.b, colors.c, colors.d][(b.i + card.index) % 4];
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.28)';
        ctx.lineWidth = 4;
        ctx.stroke();
        kit.font('RubikBold', b.size);
        put(ctx, b.text, b.size, { fill: colors.ink, x: first ? 0 : 14 });
      }, { dx: d * seq(f, [260, 130, 50, 34, 30, 0]), r: d * seq(f, [0.24, 0.12, 0.05, 0.03, 0.03, 0]) });
    });
  },
};
