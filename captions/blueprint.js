import { loud, seq, box, line, SHADE } from './_parts.js';

export default {
  name: 'Blueprint',
  author: 'Kiel',
  about: 'Every word is drafted in outline, then measured with arrows and a number.',
  fonts: ['ArchivoNarrow'],
  words: 3,
  colors: { paper: '#17478f', line: '#dfeaff', fill: 'rgba(223,234,255,.18)' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'ArchivoNarrow', size: 146, max: 740, text: loud, leading: 1.5 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 130,
      H = l.rows.length * l.leading + 80;
    box(ctx, W, H, 4, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 4, colors.paper);
    for (let x = -W / 2 + 30; x < W / 2; x += 40) line(ctx, [[x, -H / 2], [x, H / 2]], 'rgba(223,234,255,.12)', 2);
    for (let y = -H / 2 + 30; y < H / 2; y += 40) line(ctx, [[-W / 2, y], [W / 2, y]], 'rgba(223,234,255,.12)', 2);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      const y = b.y - 14,
        k = seq(f, [0.2, 0.55, 0.85, 1]);
      kit.font('ArchivoNarrow', l.size);
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 10, y - 160, (b.w + 20) * k, 230);
      ctx.clip();
      ctx.fillStyle = colors.fill;
      ctx.fillText(b.text, b.x, y);
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 6;
      ctx.strokeText(b.text, b.x, y);
      ctx.restore();
      const m = seq(f - 3, [0, 0.5, 1]);
      if (f < 3) return;
      const yy = y + 38,
        half = (b.w / 2) * m,
        mid = b.x + b.w / 2;
      for (const x of [b.x, b.x + b.w]) line(ctx, [[x, yy - 18], [x, yy + 18]], colors.line, 4);
      kit.font('ArchivoNarrow', 40);
      const no = String(Math.round(b.w)),
        g = kit.width(no) / 2 + 12;
      if (half > g + 14)
        for (const d of [-1, 1]) {
          line(ctx, [[mid + d * g, yy], [mid + d * half, yy]], colors.line, 4);
          line(ctx, [[mid + d * (half - 14), yy - 9], [mid + d * half, yy], [mid + d * (half - 14), yy + 9]], colors.line, 4);
        }
      ctx.fillStyle = colors.line;
      ctx.fillText(no, mid - g + 12, yy + 14);
    });
  },
};
