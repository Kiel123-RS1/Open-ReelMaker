import { seq, tiles, put, box, line, swing, SHADE } from './_parts.js';

export default {
  name: 'Shop Sign',
  author: 'Kiel',
  about: 'The little sign on a shop door flips round to show the next word.',
  fonts: ['Yeseva'],
  words: 2,
  colors: { a: '#c8372d', b: '#25523b', text: '#fff7e4', cord: '#f0e6cf' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    tiles(s, { family: 'Yeseva', size: 150, px: 66, py: 36, gap: 30, row: 90 }).forEach((b) => {
      const f = b.f + 3,
        turn = seq(f, [-0.7, -0.25, 0.3, 0.75, 1, 0.94, 1]);
      if (f < 0) return;
      const a = swing(t, b.w.start, { speed: 7 }) * 0.06;
      ctx.save();
      ctx.translate(b.x, b.y - b.H / 2 - 56);
      ctx.rotate(a);
      line(ctx, [[-b.W * 0.3 * Math.abs(turn), 60], [0, 0], [b.W * 0.3 * Math.abs(turn), 60]], colors.cord, 6);
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, 7);
      ctx.fillStyle = '#d9b45b';
      ctx.fill();
      ctx.translate(0, 56 + b.H / 2);
      ctx.scale(Math.max(0.03, Math.abs(turn)), 1);
      box(ctx, b.W, b.H, 26, SHADE, -b.W / 2 + 5, -b.H / 2 + 10);
      box(ctx, b.W, b.H, 26, turn > 0 === (card.index + b.i) % 2 > 0 ? colors.a : colors.b);
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 5;
      box(ctx, b.W - 26, b.H - 26, 16);
      ctx.stroke();
      kit.font('Yeseva', b.size);
      if (turn > 0) put(ctx, b.text, b.size, { fill: colors.text });
      ctx.restore();
    });
  },
};
