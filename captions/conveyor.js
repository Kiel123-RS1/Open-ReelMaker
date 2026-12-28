import { loud, seq, put, box, line } from './_parts.js';

export default {
  name: 'Conveyor',
  author: 'Kiel',
  about: 'Boxes ride along a belt and the word being said is always at the front.',
  fonts: ['Saira Stencil One'],
  words: 3,
  colors: { box: '#d3a066', tape: '#f1d9a8', ink: '#40240c', belt: '#2b2e33' },
  draw(s) {
    const { ctx, card, cards, t, colors, kit } = s;
    const all = cards.flatMap((c) => c.words),
      n = card.words[kit.now(card, t)].n,
      place = (w) => {
        const text = loud(w),
          size = kit.fit(text, 'Saira Stencil One', 640, 116);
        kit.font('Saira Stencil One', size);
        return { w, text, size, W: Math.max(260, kit.width(text) + 90) };
      },
      list = all.slice(Math.max(0, n - 2), n + 1).map(place),
      f = kit.frames(t, all[n].start),
      H = 220,
      come = seq(f, [0.72, 0.42, 0.18, 0.05, 0]) * (list.at(-1).W + 24);
    let x = 440 + come;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-540, -300, 1080, 700);
    ctx.clip();
    [...list].reverse().forEach((b) => {
      x -= b.W;
      const mid = x + b.W / 2;
      x -= 24;
      if (mid + b.W / 2 < -540) return;
      ctx.save();
      ctx.translate(mid - (list.at(-1).W < 700 && list.length < 2 ? 200 : 0), 0);
      box(ctx, b.W, H, 6, colors.box, -b.W / 2, -H / 2);
      box(ctx, b.W, 34, 0, colors.tape, -b.W / 2, -H / 2 + 14);
      line(ctx, [[-b.W / 2, H / 2 - 4], [b.W / 2, H / 2 - 4]], 'rgba(64,36,12,.4)', 8);
      kit.font('Saira Stencil One', b.size);
      put(ctx, b.text, b.size, { fill: colors.ink, y: 24 });
      ctx.restore();
    });
    box(ctx, 1080, 46, 0, colors.belt, -540, H / 2);
    const roll = (n * 97 + f * 14 * (come ? 1 : 0)) % 90;
    for (let q = -580; q < 580; q += 90) (ctx.beginPath(), ctx.arc(q - roll + 90, H / 2 + 24, 14, 0, 7), (ctx.fillStyle = '#7f868d'), ctx.fill());
    ctx.restore();
  },
};
