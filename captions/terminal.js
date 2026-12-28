import { box, SHADE } from './_parts.js';

export default {
  name: 'Terminal',
  author: 'Kiel',
  about: 'Green text types itself on a dark screen behind a blinking block.',
  fonts: ['JetBrainsMono'],
  words: 6,
  colors: { back: '#0c120e', text: '#5dff9b', bar: '#26302a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'JetBrainsMono', size: 84, max: 760, align: 'left', leading: 1.24, gap: 0.6 }),
      W = 890,
      H = Math.max(2, l.rows.length) * l.leading + 130;
    box(ctx, W, H, 18, SHADE, -W / 2 + 6, -H / 2 + 12);
    box(ctx, W, H, 18, colors.back);
    ctx.save();
    box(ctx, W, H, 18);
    ctx.clip();
    box(ctx, W, 56, 0, colors.bar, -W / 2, -H / 2);
    ctx.restore();
    ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => (ctx.beginPath(), ctx.arc(-W / 2 + 36 + i * 38, -H / 2 + 28, 11, 0, 7), (ctx.fillStyle = c), ctx.fill()));
    kit.font('JetBrainsMono', l.size);
    ctx.translate(10, 28);
    let x = l.boxes[0].x,
      y = l.boxes[0].y;
    l.boxes.forEach((b) => {
      const n = Math.max(0, Math.min(b.text.length, 1 + Math.floor(kit.frames(t, b.word.start) * 0.9)));
      if (!kit.said(b.word, t)) return;
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text.slice(0, n), b.x, b.y);
      x = b.x + kit.width(b.text.slice(0, n)) + 8;
      y = b.y;
    });
    if (Math.floor(t * 3) % 2 || t - card.start < 0.6) box(ctx, l.size * 0.55, l.size * 0.95, 0, colors.text, x, y - l.size * 0.78);
  },
};
