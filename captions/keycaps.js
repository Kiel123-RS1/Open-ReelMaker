import { loud, put, box } from './_parts.js';

export default {
  name: 'Keycaps',
  author: 'Kiel',
  about: 'Every letter is a key. They go down one after another, as if someone were typing.',
  fonts: ['IBM Plex Sans Condensed'],
  words: 3,
  colors: { key: '#eceef0', side: '#aab0b7', hit: '#ff7a45', ink: '#23272d' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length;
    card.words.forEach((w, r) => {
      const text = [...loud(w)],
        S = Math.min(116, 880 / text.length),
        f = kit.frames(t, w.start);
      text.forEach((c, i) => {
        const q = f - i,
          down = q === 0 || q === 1 || q === 2;
        ctx.save();
        ctx.translate((i - (text.length - 1) / 2) * S, (r - (n - 1) / 2) * 140);
        const k = S * 0.93;
        box(ctx, k, k + S * 0.1, S * 0.13, colors.side, -k / 2, -k / 2);
        ctx.translate(0, down ? S * 0.07 : 0);
        box(ctx, k * 0.86, k * 0.84, S * 0.11, down ? colors.hit : colors.key, -k * 0.43, -k / 2 + 3);
        if (q >= 0) {
          kit.font('IBM Plex Sans Condensed', S * 0.68);
          put(ctx, c, S * 0.68, { fill: down ? '#fff' : colors.ink, y: -S * 0.07 });
        }
        ctx.restore();
      });
    });
  },
};
