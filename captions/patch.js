import { loud, seq, tiles, on, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Patch',
  author: 'Kiel',
  about: 'Embroidered badges are ironed on, with a thick stitched rim and a puff of steam.',
  fonts: ['Bangers'],
  words: 2,
  colors: { a: '#264653', b: '#9b2226', rim: '#e9c46a', text: '#fefae0' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    tiles(s, { family: 'Bangers', size: 158, px: 76, py: 34, gap: 26, row: 26, text: loud }).forEach((b) => {
      if (b.f < 0) return;
      on(ctx, b, () => {
        box(ctx, b.W, b.H, b.H / 2, SHADE, -b.W / 2 + 5, -b.H / 2 + 11);
        box(ctx, b.W, b.H, b.H / 2, colors.rim);
        ctx.save();
        box(ctx, b.W, b.H, b.H / 2);
        ctx.clip();
        for (let x = -b.W / 2 - b.H; x < b.W / 2; x += 9) line(ctx, [[x, b.H / 2], [x + b.H, -b.H / 2]], 'rgba(90,50,0,.2)', 3);
        ctx.restore();
        const fill = (card.index + b.i) % 2 ? colors.b : colors.a;
        box(ctx, b.W - 34, b.H - 34, b.H / 2, fill);
        ctx.save();
        ctx.clip();
        for (let y = -b.H / 2; y < b.H / 2; y += 8) line(ctx, [[-b.W / 2, y], [b.W / 2, y]], 'rgba(255,255,255,.06)', 3);
        ctx.restore();
        kit.font('Bangers', b.size);
        put(ctx, b.text, b.size, { fill: 'rgba(0,0,0,.45)', x: 4, y: 6 });
        put(ctx, b.text, b.size, { fill: colors.text });
        if (b.f < 9)
          for (let q = 0; q < 8; q++) {
            ctx.beginPath();
            ctx.arc((kit.rand(b.w.n, q) - 0.5) * (b.W + 60), -b.H / 2 - b.f * (9 + q) + 10, 18 + b.f * 4, 0, 7);
            ctx.fillStyle = `rgba(255,255,255,${0.42 * (1 - b.f / 9)})`;
            ctx.fill();
          }
      }, { ky: seq(b.f, [0.72, 0.8, 0.94, 1.03, 1]), r: (kit.rand(b.w.n) - 0.5) * 0.12 });
    });
  },
};
