import { box } from './_parts.js';

export default {
  name: 'Quest',
  author: 'Kiel',
  about: 'A role-playing game box types out the line and nudges you on with a small arrow.',
  fonts: ['PressStart'],
  words: 6,
  colors: { box: '#1b2a6b', edge: '#ffffff', text: '#ffffff', now: '#ffe04a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'PressStart', size: 62, max: 740, align: 'left', leading: 1.7, gap: 0.7 }),
      W = 890,
      H = Math.max(2, l.rows.length) * l.leading + 96,
      n = kit.now(card, t);
    box(ctx, W, H, 0, '#0a0f2e');
    box(ctx, W - 14, H - 14, 0, colors.edge);
    box(ctx, W - 34, H - 34, 0, colors.box);
    for (const x of [-1, 1]) for (const y of [-1, 1]) box(ctx, 16, 16, 0, '#0a0f2e', x * (W / 2 - 8) - 8, y * (H / 2 - 8) - 8);
    kit.font('PressStart', l.size);
    l.boxes.forEach((b, i) => {
      if (!kit.said(b.word, t)) return;
      const c = Math.min(b.text.length, 1 + kit.frames(t, b.word.start));
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillText(b.text.slice(0, c), b.x + 6, b.y + 20);
      ctx.fillStyle = i === n ? colors.now : colors.text;
      ctx.fillText(b.text.slice(0, c), b.x, b.y + 14);
    });
    if (n === card.words.length - 1 && Math.floor(t * 4) % 2) {
      ctx.fillStyle = colors.edge;
      for (let q = 0; q < 4; q++) ctx.fillRect(W / 2 - 86 + q * 8, H / 2 - 62 + q * 8, 56 - q * 16, 8);
    }
  },
};
