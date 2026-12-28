import { seq } from './_parts.js';

export default {
  name: 'Block Letters',
  author: 'Kiel',
  about: 'Thick slabs of letters rise out of the screen as they are said and stay standing.',
  fonts: ['Alfa Slab One'],
  words: 3,
  colors: { face: '#ffd23f', side: '#c1440e', edge: '#2a1207' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Alfa Slab One', size: 142, max: 820, leading: 1.34 });
    kit.font('Alfa Slab One', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      const deep = seq(f, [3, 12, 26, 34, 28, 30]);
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 16;
      for (const q of [0, deep]) ctx.strokeText(b.text, b.x + q * 0.6, b.y + q);
      ctx.fillStyle = colors.side;
      for (let q = deep; q > 0; q -= 2) ctx.fillText(b.text, b.x + q * 0.6, b.y + q);
      ctx.lineWidth = 5;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = colors.face;
      ctx.fillText(b.text, b.x, b.y);
    });
  },
};
