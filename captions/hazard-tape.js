import { loud, seq, put, box, SHADE } from './_parts.js';

export default {
  name: 'Hazard Tape',
  author: 'Kiel',
  about: 'Striped warning tape is pulled tight across the screen with the word printed on it.',
  fonts: ['Alfa Slab One'],
  words: 2,
  colors: { a: '#ffd000', b: '#141414' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length;
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start);
      if (f < 0) return;
      const text = loud(w),
        size = kit.fit(text, 'Alfa Slab One', 720, 138),
        H = 190,
        d = i % 2 ? -1 : 1;
      ctx.save();
      ctx.translate(0, (i - (n - 1) / 2) * 200);
      ctx.rotate(d * (0.045 + seq(f, [0.05, 0.02, -0.012, 0])));
      ctx.beginPath();
      const k = seq(f, [0.25, 0.65, 1]);
      ctx.rect(d > 0 ? -640 : 640 - 1280 * k, -H, 1280 * k, H * 2);
      ctx.clip();
      box(ctx, 1240, H, 0, SHADE, -620, -H / 2 + 11);
      box(ctx, 1240, H, 0, colors.a, -620, -H / 2);
      for (const y of [-H / 2, H / 2 - 34]) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-620, y, 1240, 34);
        ctx.clip();
        for (let x = -660; x < 660; x += 64) {
          ctx.beginPath();
          [[x, y + 34], [x + 32, y + 34], [x + 66, y], [x + 34, y]].forEach(([a, c]) => ctx.lineTo(a, c));
          ctx.fillStyle = colors.b;
          ctx.fill();
        }
        ctx.restore();
      }
      kit.font('Alfa Slab One', size);
      put(ctx, text, size * 1.0, { fill: colors.b });
      ctx.restore();
    });
  },
};
