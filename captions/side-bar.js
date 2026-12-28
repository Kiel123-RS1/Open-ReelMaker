import { seq, on, box } from './_parts.js';

export default {
  name: 'Side Bar',
  author: 'Kiel',
  about: 'Lines hang from a bar on the left that grows as each one is needed.',
  fonts: ['IBM Plex Sans Condensed'],
  words: 6,
  colors: { text: '#ffffff', bar: '#ff4d2e', back: 'rgba(12,14,18,.72)' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'IBM Plex Sans Condensed', size: 104, max: 780, align: 'left', leading: 1.24 }),
      on = l.rows.filter((r) => kit.said(r[0].word, t));
    if (!on.length) return;
    kit.font('IBM Plex Sans Condensed', l.size);
    const f = kit.frames(t, on.at(-1)[0].word.start),
      top = l.rows[0][0].y - l.size * 0.95,
      high = (on.length - 1 + seq(f, [0.4, 0.8, 1])) * l.leading;
    on.forEach((r, i) => {
      const last = r.filter((b) => kit.said(b.word, t)).at(-1);
      box(ctx, last.x + last.w + 390 + 30, l.leading - 8, 4, colors.back, -424, top + i * l.leading + 2);
    });
    box(ctx, 18, high, 0, colors.bar, -442, top);
    ctx.fillStyle = colors.text;
    l.boxes.forEach((b) => kit.said(b.word, t) && ctx.fillText(b.text, b.x, b.y));
  },
};
