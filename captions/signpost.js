import { loud, seq, on, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Signpost',
  author: 'Kiel',
  about: 'Wooden arrows are nailed to a post one by one, pointing left and right in turn.',
  fonts: ['Londrina Solid'],
  words: 3,
  colors: { wood: '#b8793f', post: '#6e4422', text: '#fff3d6' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      H = 142,
      list = card.words.map((w, i) => {
        const text = loud(w),
          size = kit.fit(text, 'Londrina Solid', 640, 126);
        kit.font('Londrina Solid', size);
        return { w, i, text, size, W: Math.max(300, kit.width(text) + 150), x: 0, y: (i - (n - 1) / 2) * (H + 20), f: kit.frames(t, w.start) };
      });
    box(ctx, 44, n * (H + 20) + 90, 6, colors.post, -22, (-n * (H + 20)) / 2 - 30);
    list.forEach((b) => {
      if (b.f < 0) return;
      const d = b.i % 2 ? -1 : 1;
      on(ctx, { x: d * 40, y: b.y }, () => {
        const arrow = (x, y, fill) => {
          ctx.beginPath();
          [[-b.W / 2, -H / 2], [b.W / 2 - 54, -H / 2], [b.W / 2 + 8, 0], [b.W / 2 - 54, H / 2], [-b.W / 2, H / 2], [-b.W / 2 + 16, 0]].forEach(([a, c]) => ctx.lineTo(a * d + x, c + y));
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();
        };
        arrow(5, 11, SHADE);
        arrow(0, 0, colors.wood);
        for (const q of [-42, -14, 20, 46]) line(ctx, [[(-b.W / 2 + 34) * d, q], [(b.W / 2 - 70) * d, q + (kit.rand(card.index, b.i, q) - 0.5) * 10]], 'rgba(70,38,12,.18)', 4);
        kit.font('Londrina Solid', b.size);
        put(ctx, b.text, b.size, { fill: colors.text, x: -14 * d });
        for (const q of [-40, 40]) (ctx.beginPath(), ctx.arc((-b.W / 2 + 34) * d, q * 0.7, 8, 0, 7), (ctx.fillStyle = '#3d2512'), ctx.fill());
      }, { r: seq(b.f, [0.24 * d, 0.14 * d, -0.05 * d, 0.02 * d, 0]) + (kit.rand(card.index, b.i) - 0.5) * 0.06, k: seq(b.f, [1.1, 1.03, 1]) });
    });
  },
};
