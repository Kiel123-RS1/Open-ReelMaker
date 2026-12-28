import { bare, seq, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Stave',
  author: 'Kiel',
  about: 'Words sit on a music stave like notes, higher and lower, and bounce when sung.',
  fonts: ['Yeseva'],
  words: 4,
  colors: { paper: '#fffaf0', ink: '#241c2e', now: '#c2255c' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      long = card.words.map((w) => Math.max(4, bare(w).length)),
      sum = long.reduce((a, b) => a + b, 0),
      W = 900,
      now = kit.now(card, t);
    box(ctx, W, 400, 10, SHADE, -W / 2 + 6, -189);
    box(ctx, W, 400, 10, colors.paper, -W / 2, -200);
    for (let q = -2; q < 3; q++) line(ctx, [[-W / 2 + 24, q * 44 - 40], [W / 2 - 24, q * 44 - 40]], 'rgba(36,28,46,.45)', 4);
    for (const x of [W / 2 - 40, W / 2 - 24]) line(ctx, [[x, -128], [x, 48]], colors.ink, x > W / 2 - 30 ? 10 : 4);
    let x = -W / 2 + 40;
    card.words.forEach((w, i) => {
      const cw = ((W - 110) * long[i]) / sum,
        f = kit.frames(t, w.start),
        mid = x + cw / 2;
      x += cw;
      if (f < 0) return;
      const up = [0, -44, -88, -22, -66][Math.floor(kit.rand(w.n) * 5)] + 22,
        hop = seq(f, [-34, -48, -30, -8, 6, 0]),
        c = i === now ? colors.now : colors.ink,
        text = bare(w),
        size = kit.fit(text, 'Yeseva', cw - 16, 96);
      ctx.save();
      ctx.translate(mid, up + hop);
      ctx.save();
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 33, 24, 0, 0, 7);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.restore();
      line(ctx, [[30, -8], [30, -116]], c, 7);
      ctx.restore();
      kit.font('Yeseva', size);
      put(ctx, text, size, { fill: c, x: mid, y: 140 });
    });
  },
};
