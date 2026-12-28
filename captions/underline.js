import { seq, line } from './_parts.js';

export default {
  name: 'Underline',
  author: 'Kiel',
  about: 'One thick line runs under the words and stops under each as it is said.',
  fonts: ['Epilogue'],
  words: 5,
  colors: { text: '#ffffff', line: '#ffcf24', edge: '#111111' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Epilogue', size: 106, weight: 750, max: 860, leading: 1.36 }),
      n = kit.now(card, t);
    kit.font('Epilogue', l.size, 750);
    l.rows.forEach((row) => {
      const first = row[0],
        last = row.filter((b) => kit.said(b.word, t)).at(-1);
      if (!last) return;
      const before = row[row.indexOf(last) - 1],
        from = before ? before.x + before.w : first.x,
        k = seq(kit.frames(t, last.word.start), [0.3, 0.7, 0.94, 1]),
        end = kit.mix(from, last.x + last.w, k);
      line(ctx, [[first.x, first.y + 27], [end, first.y + 27]], colors.edge, 30);
      line(ctx, [[first.x, first.y + 27], [end, first.y + 27]], colors.line, 15);
    });
    l.boxes.forEach((b, i) => {
      if (i > n) ctx.globalAlpha = 0.5;
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 18;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text, b.x, b.y);
      ctx.globalAlpha = 1;
    });
  },
};
