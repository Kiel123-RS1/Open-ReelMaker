import { letters } from './_parts.js';

export default {
  name: 'Ripple',
  author: 'Kiel',
  about: 'A bump travels through the letters of each word, as if something swam under them.',
  fonts: ['Paytone One'],
  words: 4,
  colors: { text: '#ffffff', now: '#6fe3ff', edge: '#0b2a3a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Paytone One', size: 128, max: 860, leading: 1.3 });
    kit.font('Paytone One', l.size);
    l.boxes.forEach((b) => {
      if (!kit.said(b.word, t)) return;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y);
      const go = (t - b.word.start) * 1500 - b.w / 2 - 60;
      for (const c of letters(ctx, b.text)) {
        const up = Math.exp(-(((c.x - go) / 80) ** 2)) * 46,
          x = c.x - c.w / 2;
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = 20;
        ctx.strokeText(c.c, x, -up);
        ctx.fillStyle = up > 14 ? colors.now : colors.text;
        ctx.fillText(c.c, x, -up);
      }
      ctx.restore();
    });
  },
};
