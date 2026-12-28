import { bare, seq, put, box, swing, SHADE } from './_parts.js';

export default {
  name: 'Clothesline',
  author: 'Kiel',
  about: 'Words hang on cloths from a washing line and flap as the wind comes through.',
  fonts: ['Chewy'],
  words: 3,
  colors: { a: '#f7f3e8', b: '#f6bd60', c: '#84a59d', ink: '#3b2f2f', peg: '#b5651d' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const list = card.words.map((w, i) => ({ w, i, long: Math.max(5, bare(w).length) })),
      sum = list.reduce((a, b) => a + b.long, 0),
      all = Math.min(900, list.length * 420);
    let at = -all / 2;
    const dip = (x) => -150 + 44 * (1 - (x / 540) ** 2);
    ctx.beginPath();
    for (let x = -540; x <= 540; x += 40) ctx.lineTo(x, dip(x));
    ctx.strokeStyle = '#efe8da';
    ctx.lineWidth = 7;
    ctx.stroke();
    list.forEach((b) => {
      const W = (all * b.long) / sum - 18,
        x = at + W / 2 + 9,
        f = kit.frames(t, b.w.start),
        H = 270;
      at += W + 18;
      if (f < 0) return;
      const text = bare(b.w),
        size = kit.fit(text, 'Chewy', W - 36, 150),
        wind = Math.sin(t * 3.1 + b.i * 0.8) * 0.055 + swing(t, b.w.start, { speed: 7 }) * 0.13;
      ctx.save();
      ctx.translate(x, dip(x));
      ctx.transform(1, 0, wind * 1.5, 1, 0, 0);
      ctx.scale(1, seq(f, [0.35, 0.8, 1.06, 0.98, 1]));
      const cloth = (dx, dy, fill) => {
        ctx.beginPath();
        ctx.moveTo(-W / 2 + dx, dy);
        ctx.quadraticCurveTo(dx, 14 + dy, W / 2 + dx, dy);
        ctx.lineTo(W / 2 + dx, H + dy);
        ctx.bezierCurveTo(W / 5 + dx, H + dy + 26 * Math.sin(t * 5 + b.i), -W / 5 + dx, H + dy - 26 * Math.sin(t * 5 + b.i), -W / 2 + dx, H + dy);
        ctx.fillStyle = fill;
        ctx.fill();
      };
      cloth(7, 12, SHADE);
      cloth(0, 0, [colors.a, colors.b, colors.c][(b.i + card.index) % 3]);
      kit.font('Chewy', size);
      put(ctx, text, size, { fill: colors.ink, y: H * 0.52 });
      for (const q of [-1, 1]) box(ctx, 16, 50, 4, colors.peg, q * (W / 2 - 26) - 8, -24);
      ctx.restore();
    });
  },
};
