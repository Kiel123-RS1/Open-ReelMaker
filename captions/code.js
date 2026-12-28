import { bare, box, SHADE } from './_parts.js';

export default {
  name: 'Code',
  author: 'Kiel',
  about: 'Words appear as coloured code, one line each, with line numbers down the side.',
  fonts: ['JetBrainsMono'],
  words: 3,
  colors: { back: '#20232a', a: '#ff7b72', b: '#79c0ff', c: '#a5d6a7', num: '#5b6270', quote: '#e6edf3' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      W = 890,
      H = 112,
      now = kit.now(card, t),
      size = Math.min(...card.words.map((w) => kit.fit(`  "${bare(w)}",`, 'JetBrainsMono', W - 190, 84)));
    box(ctx, W, n * H + 60, 16, SHADE, -W / 2 + 6, (-n * H) / 2 - 18);
    box(ctx, W, n * H + 60, 16, colors.back, -W / 2, (-n * H) / 2 - 30);
    card.words.forEach((w, i) => {
      const y = (i - (n - 1) / 2) * H;
      if (i === now) box(ctx, W, H, 0, 'rgba(255,255,255,.07)', -W / 2, y - H / 2);
      kit.font('JetBrainsMono', 46);
      ctx.fillStyle = colors.num;
      const no = String(w.n + 1);
      ctx.fillText(no, -W / 2 + 84 - kit.width(no), y + 16);
      if (!kit.said(w, t)) return;
      const f = kit.frames(t, w.start),
        text = bare(w).slice(0, 1 + f * 2),
        open = ['say(', 'let x = ', ''][(card.index + i) % 3];
      kit.font('JetBrainsMono', size);
      const lead = kit.width(open + `"${bare(w)}"` + ')') < W - 170 ? open : '';
      let x = -W / 2 + 118;
      for (const [str, c] of [[lead, colors.a], ['"', colors.quote], [text, (card.index + i) % 2 ? colors.b : colors.c], [text === bare(w) ? '"' : '', colors.quote], [lead === 'say(' && text === bare(w) ? ')' : '', colors.a]]) {
        ctx.fillStyle = c;
        ctx.fillText(str, x, y + size * 0.35);
        x += kit.width(str);
      }
      if (i === now && Math.floor(t * 3) % 2 === 0) box(ctx, 6, size, 0, colors.quote, x + 6, y - size / 2);
    });
  },
};
