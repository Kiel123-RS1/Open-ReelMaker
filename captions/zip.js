import { seq, box, SHADE } from './_parts.js';

export default {
  name: 'Zip',
  author: 'Kiel',
  about: 'A zip runs across the frame and the words are underneath as it opens.',
  fonts: ['Epilogue'],
  words: 4,
  colors: { cloth: '#20324a', lining: '#ffb703', metal: '#d9dde1', ink: '#1c1406' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Epilogue', size: 118, weight: 850, max: 590, leading: 1.08 }),
      W = 900,
      H = l.rows.length * l.leading + 150,
      last = card.words.at(-1),
      n = kit.now(card, t),
      b = l.boxes[n],
      a = l.boxes[n - 1];
    const goal = (q) => (q ? (l.boxes.indexOf(q) + 1) / l.boxes.length : 0),
      k = kit.mix(goal(a), goal(b), seq(kit.frames(t, b.word.start), [0.4, 0.75, 0.95, 1])),
      at = -W / 2 + 40 + (W - 80) * k,
      open = (x) => (x > at ? 0 : Math.min(H / 2 - 34, (at - x) * 0.9));
    box(ctx, W, H, 16, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 16, colors.lining);
    kit.font('Epilogue', l.size, 850);
    l.boxes.forEach((q) => {
      ctx.fillStyle = colors.ink;
      if (kit.said(q.word, t)) ctx.fillText(q.text, q.x - 60, q.y);
    });
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-W / 2, (d * H) / 2);
      for (let x = -W / 2; x <= W / 2; x += 12) ctx.lineTo(x, d * open(x));
      ctx.lineTo(W / 2, (d * H) / 2);
      ctx.fillStyle = colors.cloth;
      ctx.fill();
      for (let x = -W / 2 + 10; x < W / 2; x += 20) box(ctx, 10, 18, 3, colors.metal, x, d * open(x) - (d > 0 ? 2 : 16));
    }
    if (last.end + 0.1 > t || k < 1) {
      box(ctx, 58, 48, 10, colors.metal, at - 24, -24);
      box(ctx, 92, 26, 13, colors.metal, at + 28, -13);
      box(ctx, 40, 10, 5, colors.cloth, at + 62, -5);
    }
  },
};
