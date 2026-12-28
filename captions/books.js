import { bare, seq, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Books',
  author: 'Kiel',
  about: 'Hardbacks drop onto a pile, one word along each spine.',
  fonts: ['Gloock'],
  words: 4,
  colors: { a: '#7b2d26', b: '#0b7a75', c: '#d7a13a', d: '#19535f', e: '#efe6d3' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      H = 128;
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start);
      if (f < 0) return;
      const k = (card.index + i) % 5,
        fill = [colors.a, colors.b, colors.c, colors.d, colors.e][k],
        ink = k === 2 || k === 4 ? '#241a10' : '#fbf3df',
        text = bare(w),
        size = kit.fit(text, 'Gloock', 640, 96);
      kit.font('Gloock', size);
      const W = Math.max(560, kit.width(text) + 190),
        y = ((n - 1) / 2 - i) * (H + 2),
        said = card.words.filter((q) => q.i > i && kit.said(q, t)).at(-1),
        kick = said ? seq(kit.frames(t, said.start) - 2, [0, 5, 2, 0]) : 0;
      on(ctx, { x: (kit.rand(card.index, i) - 0.5) * 70, y }, () => {
        box(ctx, W, H, 8, SHADE, -W / 2 + 7, -H / 2 + 8);
        box(ctx, W, H, 8, fill);
        for (const x of [-W / 2 + 40, W / 2 - 58]) box(ctx, 18, H, 0, ink === '#241a10' ? 'rgba(36,26,16,.55)' : 'rgba(251,243,223,.6)', x, -H / 2);
        box(ctx, W, 14, 8, 'rgba(255,255,255,.18)', -W / 2, -H / 2);
        kit.font('Gloock', size);
        put(ctx, text, size, { fill: ink });
      }, { dy: seq(f, [-240, -110, -20, 0]) + kick, r: seq(f, [0.06, 0.04, 0.02, -0.012, 0]) });
    });
  },
};
