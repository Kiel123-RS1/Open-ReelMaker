import { loud, seq, tiles, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Crane',
  author: 'Kiel',
  about: 'A hook lowers each word on two cables and lets it settle into the line.',
  fonts: ['Anton'],
  words: 3,
  colors: { beam: '#f6a800', ink: '#1a1a1a', cable: '#30343a' },
  draw(s) {
    const { ctx, colors, kit } = s;
    tiles(s, { family: 'Anton', size: 138, px: 48, py: 26, gap: 16, row: 18, text: loud }).forEach((b) => {
      const f = b.f + 3;
      if (f < 0) return;
      const down = seq(f, [420, 250, 120, 40, -10, 4, 0]),
        held = f < 8,
        a = held ? Math.sin(f * 0.9) * 0.035 : 0;
      ctx.save();
      ctx.translate(b.x, b.y - down);
      ctx.rotate(a);
      if (held) {
        line(ctx, [[-b.W / 2 + 26, -b.H / 2], [0, -b.H / 2 - 84], [b.W / 2 - 26, -b.H / 2]], colors.cable, 6);
        line(ctx, [[0, -b.H / 2 - 84], [0, -900]], colors.cable, 8);
        ctx.beginPath();
        ctx.arc(0, -b.H / 2 - 76, 16, -0.4, 3.6);
        ctx.strokeStyle = '#c0392b';
        ctx.lineWidth = 11;
        ctx.stroke();
      }
      box(ctx, b.W, b.H, 4, SHADE, -b.W / 2 + 5, -b.H / 2 + 10);
      box(ctx, b.W, b.H, 4, colors.beam);
      for (const y of [-b.H / 2, b.H / 2 - 14]) box(ctx, b.W, 14, 0, 'rgba(0,0,0,.24)', -b.W / 2, y);
      for (const x of [-1, 1]) for (const y of [-1, 1]) (ctx.beginPath(), ctx.arc(x * (b.W / 2 - 18), y * (b.H / 2 - 28), 6, 0, 7), (ctx.fillStyle = 'rgba(0,0,0,.45)'), ctx.fill());
      kit.font('Anton', b.size);
      put(ctx, b.text, b.size * 1.18, { fill: colors.ink });
      ctx.restore();
    });
  },
};
