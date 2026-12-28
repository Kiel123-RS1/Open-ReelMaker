import { bare, seq, put, box } from './_parts.js';

export default {
  name: 'Toast',
  author: 'Kiel',
  about: 'Slices pop up with the word browned into them, hang for a moment and drop back.',
  fonts: ['LilitaOne'],
  words: 2,
  colors: { bread: '#f0c987', crust: '#9a5a24', burn: '#5c2e0e', steel: '#c9ced3' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length;
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start) + 1;
      if (f < 0) return;
      const text = bare(w),
        W = n > 1 ? 410 : Math.min(860, 420 + Math.max(0, text.length - 8) * 40),
        size = kit.fit(text, 'LilitaOne', W - 128, 140),
        x = (i - (n - 1) / 2) * 430,
        up = seq(f, [250, 90, -70, -104, -96, -50, 0, 14, 0]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-540, -500, 1080, 630);
      ctx.clip();
      ctx.translate(x, up - 20);
      ctx.rotate(seq(f, [0, 0.02, 0.05, 0.05, 0.04, 0.02, 0]) * (i % 2 ? -1 : 1));
      const slice = (g, c) => {
        ctx.beginPath();
        ctx.moveTo(-W / 2 + 26 + g, 190);
        ctx.lineTo(-W / 2 + 26 + g, -40);
        ctx.bezierCurveTo(-W / 2 - 30 + g, -80, -W / 2 - 4 + g, -168 + g, -W / 2 + 90, -168 + g);
        ctx.lineTo(W / 2 - 90, -168 + g);
        ctx.bezierCurveTo(W / 2 + 4 - g, -168 + g, W / 2 + 30 - g, -80, W / 2 - 26 - g, -40);
        ctx.lineTo(W / 2 - 26 - g, 190);
        ctx.fillStyle = c;
        ctx.fill();
      };
      slice(0, colors.crust);
      slice(16, colors.bread);
      kit.font('LilitaOne', size);
      ctx.globalAlpha = 0.35;
      put(ctx, text, size, { edge: colors.crust, width: 18, y: -20 });
      ctx.globalAlpha = 1;
      put(ctx, text, size, { fill: colors.burn, y: -20 });
      ctx.restore();
    });
    box(ctx, 900, 58, 20, '#8d949b', -450, 128);
    box(ctx, 900, 44, 20, colors.steel, -450, 124);
  },
};
