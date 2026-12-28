import { loud, seq, put } from './_parts.js';

export default {
  name: 'Shout',
  author: 'Kiel',
  about: 'Every word is a spiky burst that jolts out toward you and shakes.',
  fonts: ['Bangers'],
  words: 1,
  colors: { a: '#ffd60a', b: '#ff5400', ink: '#111111' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const text = loud(card.words[0]),
      f = kit.frames(t, card.words[0].start);
    if (f < 0) return;
    const size = kit.fit(text, 'Bangers', 540, 220),
      k = seq(f, [0.55, 1.18, 0.95, 1.03, 1]);
    kit.font('Bangers', size);
    const W = Math.max(250, kit.width(text) / 2 + 110),
      H = Math.max(190, size * 0.62 + 90),
      shake = f < 9 ? [(kit.rand(f) - 0.5) * 16, (kit.rand(f, 2) - 0.5) * 16] : [0, 0];
    ctx.translate(...shake);
    ctx.rotate(-0.05);
    ctx.scale(k, k);
    const burst = (g, fill, turn) => {
      ctx.beginPath();
      const n = 32;
      for (let q = 0; q < n; q++) {
        const a = (q / n) * Math.PI * 2 + turn,
          r = q % 2 ? 0.76 : 1 + kit.rand(card.index, q) * 0.14;
        ctx.lineTo(Math.cos(a) * (W + g) * r, Math.sin(a) * (H + g) * r);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    burst(46, colors.b, 0.1);
    burst(12, colors.ink, 0);
    burst(0, colors.a, 0);
    put(ctx, text, size, { fill: colors.ink });
  },
};
