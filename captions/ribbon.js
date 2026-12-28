import { seq, box } from './_parts.js';

export default {
  name: 'Ribbon',
  author: 'Kiel',
  about: 'A satin ribbon unrolls from the middle, folds at both ends and shows the words.',
  fonts: ['Yeseva'],
  words: 3,
  colors: { silk: '#b5179e', dark: '#7a0f6b', text: '#fff4fb' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Yeseva', size: 122, max: 640, leading: 1.5 });
    l.rows.forEach((r, k) => {
      const f = kit.frames(t, r[0].word.start) + 1;
      if (f < 0) return;
      const open = seq(f, [0.12, 0.42, 0.74, 0.95, 1.03, 1]),
        W = (r.width + 110) * open,
        y = (k - (l.rows.length - 1) / 2) * l.leading,
        H = l.size * 1.28;
      for (const d of [-1, 1]) {
        ctx.beginPath();
        const x = (d * W) / 2;
        [[x - d * 34, y - H / 2 + 26], [x + d * 78 * open, y - H / 2 + 26], [x + d * 44 * open, y + 26], [x + d * 78 * open, y + H / 2 + 26], [x - d * 34, y + H / 2 + 26]].forEach(([a, b]) => ctx.lineTo(a, b));
        ctx.fillStyle = colors.dark;
        ctx.fill();
        ctx.beginPath();
        [[x, y + H / 2], [x - d * 34, y + H / 2], [x - d * 34, y + H / 2 + 26]].forEach(([a, b]) => ctx.lineTo(a, b));
        ctx.fillStyle = '#47083e';
        ctx.fill();
      }
      box(ctx, W, H, 0, colors.silk, -W / 2, y - H / 2);
      box(ctx, W, H * 0.16, 0, 'rgba(255,255,255,.18)', -W / 2, y - H / 2 + H * 0.1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-W / 2, y - H, W, H * 2);
      ctx.clip();
      kit.font('Yeseva', l.size);
      r.forEach((b) => {
        const g = kit.frames(t, b.word.start);
        if (g < 0) return;
        ctx.fillStyle = colors.text;
        ctx.globalAlpha = seq(g, [0.5, 1]);
        ctx.fillText(b.text, b.x, b.y + seq(g, [14, 4, 0]));
      });
      ctx.restore();
      ctx.globalAlpha = 1;
    });
  },
};
