import { loud, seq, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Passport',
  author: 'Kiel',
  about: 'Inked entry stamps, round, oval and square, hit one after another at odd angles.',
  fonts: ['Krona One', 'Saira Stencil One'],
  words: 3,
  colors: { page: '#efe7d3', a: '#a3262a', b: '#1d4f91', c: '#2c6e49' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const N = card.words.length,
      W = 880,
      H = N > 1 ? 470 : 330;
    box(ctx, W, H, 16, SHADE, -W / 2 + 6, -H / 2 + 10);
    box(ctx, W, H, 16, colors.page);
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      for (let x = -W / 2 + 14; x <= W / 2 - 14; x += 22) ctx.lineTo(x, -H / 2 + 34 + (k * (H - 60)) / 8 + Math.sin(x / 46 + k) * 9);
      ctx.strokeStyle = 'rgba(80,110,120,.16)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start);
      if (f < 0) return;
      const text = loud(w),
        half = N > 1,
        size = kit.fit(text, 'Krona One', text.length > 10 ? 560 : half ? 330 : 560, 84),
        b = { x: half ? (i % 2 ? 205 : -205) : 0, y: half ? (N === 2 ? 0 : i < 2 ? -95 : 105) : 0 };
      if (N === 3 && i === 2) b.x = 0;
      kit.font('Krona One', size);
      const w2 = kit.width(text) / 2 + 48,
        room = Math.max(0, W / 2 - 12 - w2),
        ink = [colors.a, colors.b, colors.c][(card.index + i) % 3],
        form = (card.index + i) % 3;
      b.x = Math.max(-room, Math.min(room, b.x));
      on(ctx, b, () => {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        const ring = (g) => {
          ctx.beginPath();
          if (form === 0) ctx.ellipse(0, 0, w2 - g + 14, 104 - g, 0, 0, 7);
          else if (form === 1) ctx.roundRect(-w2 + g, -84 + g, w2 * 2 - g * 2, 168 - g * 2, 12);
          else {
            const a = w2 + 16 - g,
              c = 88 - g;
            [[-a, 0], [-a + 46, -c], [a - 46, -c], [a, 0], [a - 46, c], [-a + 46, c]].forEach(([x, y]) => ctx.lineTo(x, y));
            ctx.closePath();
          }
          ctx.stroke();
        };
        ring(0);
        ctx.lineWidth = 4;
        ring(14);
        kit.font('Krona One', size);
        put(ctx, text, size, { fill: ink });
        ctx.fillStyle = colors.page;
        for (let k = 0; k < 26; k++) ctx.fillRect((kit.rand(w.n, k, 1) - 0.5) * w2 * 2, (kit.rand(w.n, k, 2) - 0.5) * 180, 5 + kit.rand(w.n, k, 3) * 9, 4);
      }, { k: seq(f, [1.35, 0.95, 1]), r: (kit.rand(w.n, 'r') - 0.5) * 0.3, a: seq(f, [0.6, 1, 0.88]) });
    });
  },
};
