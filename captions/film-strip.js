import { loud, seq, put, box } from './_parts.js';

export default {
  name: 'Film Strip',
  author: 'Kiel',
  about: 'A strip of film jerks forward one frame at a time, a word in every frame.',
  fonts: ['Anton'],
  words: 1,
  colors: { film: '#17130f', light: '#f6d9a8', ink: '#2a1a0c' },
  draw(s) {
    const { ctx, card, cards, t, colors, kit } = s;
    const all = cards.flatMap((c) => c.words),
      n = card.words[0].n,
      f = kit.frames(t, card.words[0].start),
      W = 700,
      H = 300,
      pull = seq(f, [0.55, 0.12, -0.05, 0]),
      weave = (kit.rand(Math.floor(t * 12)) - 0.5) * 4;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-540, -330, 1080, 660);
    ctx.clip();
    ctx.translate(weave, pull * (H + 26));
    ctx.fillStyle = colors.film;
    ctx.fillRect(-W / 2 - 76, -900, W + 152, 1800);
    for (let y = -14; y < 15; y++) for (const x of [-W / 2 - 56, W / 2 + 18]) box(ctx, 38, 44, 9, 'rgba(255,246,225,.85)', x, y * 65.2 - 22);
    for (const d of [-1, 0, 1]) {
      const w = all[n + d];
      const y = d * (H + 26);
      box(ctx, W, H, 14, d ? '#8d7a5c' : colors.light, -W / 2, y - H / 2);
      if (!w || d > 0) continue;
      const text = loud(w),
        size = kit.fit(text, 'Anton', W - 80, 210);
      kit.font('Anton', size);
      put(ctx, text, size * 1.18, { fill: colors.ink, y });
    }
    ctx.restore();
  },
};
