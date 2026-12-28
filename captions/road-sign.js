import { seq, box, line, SHADE } from './_parts.js';

export default {
  name: 'Road Sign',
  author: 'Kiel',
  about: 'A green overhead sign. Headlights sweep across and each word lights up as they pass.',
  fonts: ['Barlow Condensed'],
  words: 4,
  colors: { board: '#0b6b43', text: '#ffffff', dim: '#3c8f6c' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Barlow Condensed', size: 132, max: 720, align: 'left', leading: 1.1 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 210,
      H = l.rows.length * l.leading + 84;
    for (const x of [-W * 0.3, W * 0.3]) box(ctx, 26, 70, 0, '#7f868b', x - 13, -H / 2 - 58);
    box(ctx, W, H, 26, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 26, colors.board);
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 8;
    box(ctx, W - 24, H - 24, 18);
    ctx.stroke();
    kit.font('Barlow Condensed', l.size);
    const dx = -W / 2 + 54 + 360;
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      ctx.fillStyle = f < 0 ? colors.dim : colors.text;
      ctx.save();
      if (f >= 0 && f < 8) {
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = seq(f, [50, 44, 34, 26, 18, 12, 6, 2]) * ctx.getTransform().a;
      }
      ctx.fillText(b.text, b.x + dx, b.y);
      ctx.restore();
    });
    ctx.save();
    ctx.translate(W / 2 - 86, 0);
    line(ctx, [[-34, 40], [30, -30]], colors.text, 17);
    line(ctx, [[-12, -34], [34, -34], [34, 12]], colors.text, 17);
    ctx.restore();
  },
};
