import { loud, put, box, SHADE } from './_parts.js';

export default {
  name: 'Calendar',
  author: 'Kiel',
  about: 'One word to a page. Each page is torn off the pad to show the next.',
  fonts: ['Archivo', 'Anton'],
  words: 1,
  colors: { page: '#fbfaf6', head: '#d7342b', ink: '#1b1b1b' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const W = 640,
      H = 400,
      f = kit.frames(t, card.start),
      page = (c, more) => {
        box(ctx, W, H, 10, colors.page);
        ctx.fillStyle = colors.head;
        ctx.fillRect(-W / 2, -H / 2, W, 84);
        const text = loud(c.words[0]),
          size = kit.fit(text, 'Anton', W - 70, 210);
        kit.font('Anton', size);
        if (more) put(ctx, text, size * 1.16, { fill: colors.ink, y: 36 });
        kit.font('Archivo', 40);
        put(ctx, 'NO. ' + (c.index + 1), 40, { fill: '#fff', y: -H / 2 + 42 });
      };
    box(ctx, W, H, 10, SHADE, -W / 2 + 8, -H / 2 + 26);
    for (const d of [18, 12, 6]) box(ctx, W, H, 10, d === 12 ? '#e4e1d8' : '#cfcbbf', -W / 2, -H / 2 + d);
    page(card, true);
    if (card.prev && f < 6) {
      ctx.save();
      const k = (f + 1) / 6;
      ctx.translate(k * 300, -H / 2 + k * k * 900);
      ctx.rotate(k * 0.7);
      ctx.translate(0, H / 2);
      page(card.prev, true);
      ctx.restore();
    }
    for (const x of [-170, 170]) box(ctx, 26, 62, 13, '#3a3d42', x - 13, -H / 2 - 32);
  },
};
