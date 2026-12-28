import { seq, box } from './_parts.js';

export default {
  name: 'Neon',
  author: 'Kiel',
  about: 'Glass tubes flicker twice and catch. Unlit tubes wait in the dark until their word.',
  fonts: ['Paytone One'],
  words: 3,
  colors: { on: '#ff5fa2', hot: '#ffe9f3', off: '#5b4550', board: 'rgba(14,10,18,.82)' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Paytone One', size: 142, max: 790, leading: 1.24 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 100;
    box(ctx, W, l.rows.length * l.leading + 60, 30, colors.board);
    kit.font('Paytone One', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start),
        lit = f >= 0 && seq(f, [1, 0, 0, 1, 0, 1, 1]);
      ctx.lineWidth = l.size * 0.055;
      if (!lit) {
        ctx.strokeStyle = colors.off;
        ctx.strokeText(b.text, b.x, b.y);
        return;
      }
      ctx.save();
      ctx.shadowColor = colors.on;
      ctx.shadowBlur = 40 * ctx.getTransform().a;
      ctx.strokeStyle = colors.on;
      ctx.lineWidth = l.size * 0.09;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.restore();
      ctx.strokeStyle = colors.hot;
      ctx.lineWidth = l.size * 0.034;
      ctx.strokeText(b.text, b.x, b.y);
    });
  },
};
