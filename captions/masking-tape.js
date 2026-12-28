import { seq, tiles, on, put, line, SHADE } from './_parts.js';

export default {
  name: 'Masking Tape',
  author: 'Kiel',
  about: 'Strips of tape pressed on from left to right, with the word already on them in marker.',
  fonts: ['PermanentMarker'],
  words: 3,
  colors: { a: '#e9d8a6', b: '#94d2bd', ink: '#1b1b1e' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    tiles(s, { family: 'PermanentMarker', size: 124, px: 56, py: 16, gap: 6, row: 2 }).forEach((b) => {
      if (b.f < 0) return;
      const k = seq(b.f, [0.2, 0.52, 0.8, 0.94, 1]);
      on(ctx, b, () => {
        ctx.beginPath();
        ctx.rect(-b.W / 2 - 30, -b.H, (b.W + 60) * k, b.H * 2);
        ctx.clip();
        const strip = (dx, dy, fill) => {
          ctx.beginPath();
          for (let q = 0; q <= 8; q++) ctx.lineTo(-b.W / 2 + dx + (q % 2 ? 9 : 0), -b.H / 2 + dy + (b.H * q) / 8);
          for (let q = 8; q >= 0; q--) ctx.lineTo(b.W / 2 + dx - (q % 2 ? 0 : 9), -b.H / 2 + dy + (b.H * q) / 8);
          ctx.fillStyle = fill;
          ctx.fill();
        };
        strip(3, 8, SHADE);
        strip(0, 0, (card.index + b.i) % 2 ? colors.b : colors.a);
        ctx.strokeStyle = 'rgba(255,255,255,.22)';
        ctx.lineWidth = 3;
        for (let q = 0; q < b.W / 34; q++) line(ctx, [[-b.W / 2 + 12 + q * 34, -b.H / 2], [-b.W / 2 + 4 + q * 34, b.H / 2]], 'rgba(255,255,255,.2)', 3);
        kit.font('PermanentMarker', b.size);
        put(ctx, b.text, b.size, { fill: colors.ink });
      }, { r: (kit.rand(card.index, b.i) - 0.5) * 0.12 });
    });
  },
};
