import { box, line, SHADE } from './_parts.js';

export default {
  name: 'Notebook',
  author: 'Kiel',
  about: 'Handwriting runs along ruled paper as fast as the words are said.',
  fonts: ['GochiHand'],
  words: 6,
  colors: { paper: '#fdfdf8', rule: '#9fc4e8', margin: '#e88a8a', ink: '#1d3a8a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'GochiHand', size: 124, max: 720, align: 'left', leading: 0.98 }),
      W = 890,
      H = Math.max(2, l.rows.length) * l.leading + 84;
    box(ctx, W, H, 8, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 8, colors.paper);
    for (let y = l.rows[0][0].y + 14 - l.leading; y < H / 2; y += l.leading) if (y > -H / 2 + 8) line(ctx, [[-W / 2, y], [W / 2, y]], colors.rule, 4);
    line(ctx, [[-W / 2 + 96, -H / 2], [-W / 2 + 96, H / 2]], colors.margin, 4);
    for (const y of [-H / 4, H / 4]) (ctx.beginPath(), ctx.arc(-W / 2 + 46, y, 17, 0, 7), (ctx.fillStyle = 'rgba(0,0,0,.45)'), ctx.fill());
    kit.font('GochiHand', l.size);
    ctx.translate(48, 0);
    l.boxes.forEach((b) => {
      const k = kit.ramp(t, b.word.start, Math.max(0.12, (b.word.end - b.word.start) * 0.8));
      if (!k) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(b.x - 12, b.y - 130);
      ctx.lineTo(b.x - 12 + (b.w + 44) * k, b.y - 130);
      ctx.lineTo(b.x - 12 + (b.w + 44) * k - 26, b.y + 60);
      ctx.lineTo(b.x - 12, b.y + 60);
      ctx.clip();
      ctx.fillStyle = colors.ink;
      ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    });
  },
};
