import { loud, put, box, SHADE } from './_parts.js';

export default {
  name: 'Odometer',
  author: 'Kiel',
  about: 'Letters roll upward on little wheels and stop one by one.',
  fonts: ['Archivo'],
  words: 2,
  colors: { wheel: '#f3f1ea', ink: '#17181a', case: '#2a2d31' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      n = card.words.length;
    card.words.forEach((w, r) => {
      const text = [...loud(w)],
        S = Math.min(118, 850 / text.length),
        H = S * 1.44,
        f = kit.frames(t, w.start),
        y = (r - (n - 1) / 2) * 200;
      if (f < 0) return;
      box(ctx, text.length * S + 34, H + 34, 14, SHADE, (-text.length * S) / 2 - 12, y - H / 2 - 6);
      box(ctx, text.length * S + 34, H + 34, 14, colors.case, (-text.length * S) / 2 - 17, y - H / 2 - 17);
      text.forEach((c, i) => {
        const x = (i - (text.length - 1) / 2) * S,
          stop = 4 + i * 1.2,
          left = Math.max(0, stop - f),
          go = left * 0.62,
          whole = Math.floor(go),
          part = go - whole,
          at = (k) => (k ? ABC[(c.charCodeAt(0) + k * 7) % 26] : c);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - S / 2 + 2, y - H / 2, S - 4, H);
        ctx.clip();
        const g = ctx.createLinearGradient(0, y - H / 2, 0, y + H / 2);
        [['#8d8c86', 0], [colors.wheel, 0.3], [colors.wheel, 0.7], ['#8d8c86', 1]].forEach(([q, p]) => g.addColorStop(p, q));
        ctx.fillStyle = g;
        ctx.fillRect(x - S / 2, y - H / 2, S, H);
        kit.font('Archivo', S * 1.02);
        for (const d of [0, 1]) put(ctx, at(whole + d), S * 1.02, { fill: colors.ink, x, y: y + part * H - d * H });
        ctx.restore();
      });
    });
  },
};
