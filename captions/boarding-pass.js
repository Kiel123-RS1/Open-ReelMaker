import { bare, loud, seq, box, line, SHADE } from './_parts.js';

export default {
  name: 'Boarding Pass',
  author: 'Kiel',
  about: 'A pass feeds out of the machine, one box of print for each word.',
  fonts: ['B612 Mono', 'IBM Plex Sans Condensed'],
  words: 3,
  colors: { card: '#f7f8fa', band: '#0f4c81', ink: '#141b26' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.filter((w) => kit.said(w, t)).length;
    if (!n) return;
    const W = 850,
      H = 330,
      long = card.words.map((w) => Math.max(5, bare(w).length)),
      sum = long.reduce((a, b) => a + b, 0),
      f = kit.frames(t, card.words[0].start),
      out = seq(f, [0.25, 0.42, 0.55, 0.78, 0.9, 1]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-W / 2 - 20, -H / 2 - 4, W + 60, H + 60);
    ctx.clip();
    ctx.translate(0, -H * (1 - out));
    box(ctx, W, H, 22, SHADE, -W / 2 + 7, -H / 2 + 12);
    box(ctx, W, H, 22, colors.card);
    ctx.save();
    box(ctx, W, H, 22);
    ctx.clip();
    box(ctx, W, 74, 0, colors.band, -W / 2, -H / 2);
    ctx.restore();
    ctx.fillStyle = '#fff';
    kit.font('IBM Plex Sans Condensed', 44);
    ctx.fillText('BOARDING', -W / 2 + 34, -H / 2 + 54);
    ctx.fillText('SEAT ' + (card.index + 1) + 'ABCDEF'[card.index % 6], W / 2 - 200, -H / 2 + 54);
    card.words.forEach((w, i) => {
      const cell = (W * long[i]) / sum,
        x = -W / 2 + (W * long.slice(0, i).reduce((a, b) => a + b, 0)) / sum;
      if (i) {
        ctx.setLineDash([10, 12]);
        line(ctx, [[x, -H / 2 + 92], [x, H / 2 - 16]], 'rgba(20,27,38,.35)', 4);
        ctx.setLineDash([]);
      }
      kit.font('IBM Plex Sans Condensed', 32);
      ctx.fillStyle = 'rgba(20,27,38,.55)';
      ctx.fillText(['FROM', 'TO', 'GATE'][i % 3], x + 26, -H / 2 + 126);
      if (!kit.said(w, t)) return;
      const text = loud(w),
        size = kit.fit(text, 'B612 Mono', cell - 46, 118),
        shown = Math.ceil(text.length * seq(kit.frames(t, w.start), [0.3, 0.6, 1]));
      kit.font('B612 Mono', size);
      ctx.fillStyle = colors.ink;
      ctx.fillText(text.slice(0, shown), x + 24, 64);
    });
    ctx.restore();
    box(ctx, W + 70, 24, 12, '#1c222c', -W / 2 - 35, -H / 2 - 22);
  },
};
