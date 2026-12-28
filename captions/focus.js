import { seq } from './_parts.js';

export default {
  name: 'Focus',
  author: 'Kiel',
  about: 'Each word is a blur until the lens finds it, overshoots a little and settles sharp.',
  fonts: ['Gloock'],
  words: 4,
  colors: { text: '#ffffff', shade: '#000000' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Gloock', size: 128, max: 860 });
    kit.font('Gloock', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      const blur = seq(f, [26, 17, 9, 3, 0, 4, 2, 0]);
      ctx.save();
      ctx.shadowColor = colors.shade;
      ctx.shadowBlur = 26 * (ctx.getTransform().a || 1);
      if (blur) ctx.filter = `blur(${(blur * ctx.getTransform().a).toFixed(1)}px)`;
      ctx.fillStyle = colors.text;
      ctx.globalAlpha = seq(f, [0.5, 0.8, 1]);
      ctx.fillText(b.text, b.x, b.y);
      ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    });
  },
};
