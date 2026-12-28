import { seq, line, SHADE } from './_parts.js';

export default {
  name: 'Clipping',
  author: 'Kiel',
  about: 'A headline cut out of a newspaper, set in uneven columns, dropped flat on the page.',
  fonts: ['PT Serif'],
  words: 5,
  colors: { paper: '#ece6d6', ink: '#17150f' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'PT Serif', size: 118, max: 740, leading: 1.08 }),
      f = kit.frames(t, card.words[0].start - 0.08),
      W = Math.max(...l.rows.map((r) => r.width)) + 90,
      H = l.rows.length * l.leading + 130;
    ctx.save();
    ctx.rotate((kit.rand(card.index) - 0.5) * 0.09 + seq(f, [0.3, 0.12, -0.03, 0]));
    const k = seq(f, [1.4, 1.12, 0.98, 1]);
    ctx.scale(k, k);
    const cut = (dx, dy, fill) => {
      ctx.beginPath();
      const p = [[0, 0], [0.33, 0.012], [0.7, -0.014], [1, 0.01], [1.01, 0.5], [0.99, 1], [0.52, 1.018], [0, 0.99]];
      p.forEach(([a, b]) => ctx.lineTo(-W / 2 + a * W + dx, -H / 2 + b * H + dy));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    cut(7, 13, SHADE);
    cut(0, 0, colors.paper);
    ctx.fillStyle = 'rgba(23,21,15,.36)';
    for (let c = 0; c < 3; c++) for (let q = 0; q < 3; q++) ctx.fillRect(-W / 2 + 34 + (c * (W - 68)) / 3, H / 2 - 62 + q * 16, ((W - 68) / 3 - 22) * (q === 2 ? 0.4 + kit.rand(card.index, c) * 0.5 : 1), 6);
    line(ctx, [[-W / 2 + 34, H / 2 - 82], [W / 2 - 34, H / 2 - 82]], colors.ink, 4);
    kit.font('PT Serif', l.size);
    l.boxes.forEach((b) => {
      ctx.globalAlpha = kit.said(b.word, t) ? 1 : 0.2;
      ctx.fillStyle = colors.ink;
      ctx.fillText(b.text, b.x, b.y - 40);
    });
    ctx.restore();
  },
};
