import { loud, seq, tiles, put, line, swing, SHADE } from './_parts.js';

export default {
  name: 'Luggage Tag',
  author: 'Kiel',
  about: 'Card tags on string that drop, catch and swing from their eyelet.',
  fonts: ['Barlow Condensed'],
  words: 2,
  colors: { card: '#e7c88f', ink: '#2b1b10', string: '#f7f1e3', ring: '#a5352b' },
  draw(s) {
    const { ctx, t, colors, kit } = s;
    tiles(s, { family: 'Barlow Condensed', size: 150, px: 60, py: 22, gap: 40, row: 70, text: loud }).forEach((b) => {
      if (b.f < 0) return;
      const a = swing(t, b.w.start, { speed: 9 }) * 0.26 * (b.i % 2 ? -1 : 1),
        drop = seq(b.f, [-90, -30, 0]);
      ctx.save();
      ctx.translate(b.x, b.y - b.H / 2 - 64 + drop);
      ctx.rotate(a);
      line(ctx, [[-16, -40], [0, 40], [16, -40]], colors.string, 6);
      const W = b.W,
        H = b.H + 26,
        tag = (dx, dy, fill) => {
          ctx.beginPath();
          [[-W / 2 + 40, 14], [W / 2 - 40, 14], [W / 2, 54], [W / 2, 14 + H], [-W / 2, 14 + H], [-W / 2, 54]].forEach(([x, y]) => ctx.lineTo(x + dx, y + dy));
          ctx.fillStyle = fill;
          ctx.fill();
        };
      tag(6, 10, SHADE);
      tag(0, 0, colors.card);
      ctx.beginPath();
      ctx.arc(0, 40, 17, 0, 7);
      ctx.fillStyle = colors.ring;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 40, 8, 0, 7);
      ctx.fillStyle = '#1c130c';
      ctx.fill();
      kit.font('Barlow Condensed', b.size);
      put(ctx, b.text, b.size, { fill: colors.ink, y: 14 + H / 2 + 18 });
      ctx.restore();
    });
  },
};
