import { loud, letters } from './_parts.js';

export default {
  name: 'Loudness',
  author: 'Kiel',
  about: 'Letters stretch up and down like sound bars while their word is spoken, then sit still.',
  fonts: ['LeagueGothic'],
  words: 3,
  colors: { text: '#f4ff61', rest: '#ffffff', edge: '#10140a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'LeagueGothic', size: 190, max: 860, text: loud, leading: 1.3, gap: 0.2 });
    kit.font('LeagueGothic', l.size);
    l.boxes.forEach((b) => {
      if (!kit.said(b.word, t)) return;
      const live = t < b.word.end + 0.08;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y - l.size * 0.36);
      for (const c of letters(ctx, b.text)) {
        const k = live ? 0.72 + 0.62 * kit.rand(b.word.n, c.i, Math.floor(t * 12)) : 1;
        ctx.save();
        ctx.scale(1, k);
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = 20;
        ctx.strokeText(c.c, c.x - c.w / 2, l.size * 0.36);
        ctx.restore();
      }
      for (const c of letters(ctx, b.text)) {
        const k = live ? 0.72 + 0.62 * kit.rand(b.word.n, c.i, Math.floor(t * 12)) : 1;
        ctx.save();
        ctx.scale(1, k);
        ctx.fillStyle = live ? colors.text : colors.rest;
        ctx.fillText(c.c, c.x - c.w / 2, l.size * 0.36);
        ctx.restore();
      }
      ctx.restore();
    });
  },
};
