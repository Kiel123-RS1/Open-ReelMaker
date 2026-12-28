import { bare, seq, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Instant Photo',
  author: 'Kiel',
  about: 'An instant picture slides out dark and the word slowly develops on it.',
  fonts: ['Knewave'],
  words: 2,
  colors: { frame: '#fdfcf8', dark: '#26323a', light: '#f29f5c', text: '#fffaf0' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start),
        n = card.words.length;
      if (f < 0) return;
      const S = n > 1 ? 400 : 470,
        k = kit.ramp(t, w.start, 0.42),
        text = bare(w),
        size = kit.fit(text, 'Knewave', S - 70, 160);
      on(ctx, { x: (i - (n - 1) / 2) * 420, y: n > 1 ? (i ? 22 : -22) : 0 }, () => {
        box(ctx, S, S * 0.94, 6, SHADE, -S / 2 + 6, -S * 0.42 + 12);
        box(ctx, S, S * 0.94, 6, colors.frame, -S / 2, -S * 0.42);
        const P = S - 44,
          H = S * 0.66;
        box(ctx, P, H, 0, colors.dark, -P / 2, -S * 0.42 + 22);
        ctx.globalAlpha = k;
        const g = ctx.createLinearGradient(0, -S * 0.4, 0, S * 0.26);
        g.addColorStop(0, colors.light);
        g.addColorStop(1, '#7b3f61');
        box(ctx, P, H, 0, g, -P / 2, -S * 0.42 + 22);
        ctx.globalAlpha = 0.3 + 0.7 * k;
        kit.font('Knewave', size);
        put(ctx, text, size, { fill: colors.text, edge: 'rgba(40,20,30,.5)', width: 12, y: -S * 0.42 + 22 + H / 2 });
      }, { r: (kit.rand(card.index, i) - 0.5) * 0.16, dy: seq(f, [-60, -34, -12, 0]) });
    });
  },
};
