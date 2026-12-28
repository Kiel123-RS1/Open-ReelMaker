import { seq, box } from './_parts.js';

export default {
  name: 'Pill',
  author: 'Kiel',
  about: 'A rounded block slides along the line and sits behind the word being said.',
  fonts: ['Epilogue'],
  words: 5,
  colors: { text: '#ffffff', pill: '#1f6bff', edge: '#101010' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Epilogue', size: 100, weight: 800, max: 820, gap: 0.42, leading: 1.4 }),
      n = kit.now(card, t),
      a = l.boxes[Math.max(0, n - 1)],
      b = l.boxes[n],
      k = b.line === a.line ? seq(kit.frames(t, b.word.start), [0.25, 0.62, 0.88, 1.04, 1]) : 1,
      x = kit.mix(a.x, b.x, k),
      w = kit.mix(a.w, b.w, k);
    kit.font('Epilogue', l.size, 800);
    l.boxes.forEach((q) => {
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 18;
      ctx.strokeText(q.text, q.x, q.y);
    });
    box(ctx, w + 48, l.size * 1.22, l.size * 0.34, colors.pill, x - 24, b.y - l.size * 0.96);
    ctx.fillStyle = colors.text;
    l.boxes.forEach((q) => ctx.fillText(q.text, q.x, q.y));
  },
};
