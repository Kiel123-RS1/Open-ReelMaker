import { bare, seq, on, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Playing Cards',
  author: 'Kiel',
  about: 'Cards are dealt face down and flipped over as each word is said.',
  fonts: ['Yeseva'],
  words: 3,
  colors: { face: '#fffef9', back: '#1f5f8b', red: '#c4252f', black: '#1a1a1d' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      long = card.words.map((w) => Math.max(5, bare(w).length)),
      sum = long.reduce((a, b) => a + b, 0),
      all = Math.min(900, n * 380);
    card.words.forEach((w, i) => {
      const deal = kit.frames(t, card.start) - i * 2,
        f = kit.frames(t, w.start);
      if (deal < 0) return;
      const W = (all * long[i]) / sum - 6,
        mid = -all / 2 + (all * (long.slice(0, i).reduce((a, b) => a + b, 0) + long[i] / 2)) / sum,
        H = 400,
        turn = seq(f, f < 0 ? [-1] : [-0.6, -0.12, 0.4, 0.85, 1]),
        open = turn > 0,
        fly = seq(deal, [420, 200, 60, 0]),
        text = bare(w),
        size = kit.fit(text, 'Yeseva', W - 44, 132),
        ink = (card.index + i) % 2 ? colors.red : colors.black;
      on(ctx, { x: mid, y: Math.abs(i - (n - 1) / 2) * 16 }, () => {
        box(ctx, W, H, 24, SHADE, -W / 2 + 5, -H / 2 + 10);
        box(ctx, W, H, 24, open ? colors.face : colors.back);
        if (!open) {
          ctx.strokeStyle = 'rgba(255,255,255,.75)';
          ctx.lineWidth = 6;
          ctx.strokeRect(-W / 2 + 22, -H / 2 + 22, W - 44, H - 44);
          for (let q = -4; q < 5; q++) line(ctx, [[q * 34, -H / 2 + 26], [q * 34, H / 2 - 26]], 'rgba(255,255,255,.22)', 8);
          return;
        }
        kit.font('Yeseva', size);
        put(ctx, text, size, { fill: ink });
        kit.font('Yeseva', 54);
        for (const r of [0, Math.PI]) {
          ctx.save();
          ctx.rotate(r);
          ctx.fillStyle = ink;
          ctx.fillText(text[0].toUpperCase(), -W / 2 + 18, -H / 2 + 60);
          ctx.restore();
        }
      }, { kx: Math.abs(turn), dy: -fly, r: (i - (n - 1) / 2) * 0.07 + fly / 900 });
    });
  },
};
