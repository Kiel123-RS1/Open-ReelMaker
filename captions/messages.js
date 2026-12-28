import { seq, box, SHADE } from './_parts.js';

export default {
  name: 'Messages',
  author: 'Kiel',
  about: 'Chat bubbles arrive from both sides after a moment of three bouncing dots.',
  fonts: ['Inter'],
  words: 3,
  colors: { mine: '#0a84ff', theirs: '#e9e9ee', ink: '#111114', light: '#ffffff' },
  draw(s) {
    const { ctx, card, cards, t, colors, kit } = s;
    const recent = cards.slice(Math.max(0, card.index - 1), card.index + 1);
    let y = 130;
    [...recent].reverse().forEach((c) => {
      const right = c.index % 2,
        l = kit.lines(c.words, { family: 'Inter', size: 88, max: 610, align: 'left', leading: 1.2, weight: 500 }),
        said = l.boxes.filter((b) => kit.said(b.word, t)),
        W = Math.max(...l.rows.map((r) => r.width)) + 90,
        H = l.rows.length * l.leading + 52,
        f = kit.frames(t, c.start),
        k = seq(f, [0.5, 0.85, 1.05, 1]);
      y -= H;
      ctx.save();
      ctx.translate(right ? 440 : -440, y + H);
      ctx.scale(k, k);
      ctx.translate(right ? -W : 0, -H);
      box(ctx, W, H, 48, SHADE, 4, 9);
      box(ctx, W, H, [48, 48, right ? 10 : 48, right ? 48 : 10], right ? colors.mine : colors.theirs, 0, 0);
      ctx.fillStyle = right ? colors.light : colors.ink;
      if (!said.length) for (let q = 0; q < 3; q++) (ctx.beginPath(), ctx.arc(60 + q * 44, H / 2 + Math.sin(t * 12 - q) * 8, 14, 0, 7), ctx.fill());
      kit.font('Inter', l.size, 500);
      l.boxes.forEach((b) => {
        ctx.globalAlpha = kit.said(b.word, t) ? 1 : 0.16;
        if (said.length) ctx.fillText(b.text, b.x + 305 + 45, b.y + H / 2);
      });
      ctx.restore();
      y -= 22;
    });
  },
};
