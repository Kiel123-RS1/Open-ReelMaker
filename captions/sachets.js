import { loud, seq, put, box, SHADE } from './_parts.js';

export default {
  name: 'Sachets',
  author: 'Kiel',
  about: 'A strip of shop sachets hangs down, one word a packet, and the next one unrolls.',
  fonts: ['Bangers'],
  words: 3,
  colors: { a: '#e5383b', b: '#00a6a6', c: '#7a3cc2', foil: '#f3f5f7', text: '#ffffff' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      H = 176;
    card.words.forEach((w, i) => {
      const f = kit.frames(t, w.start);
      if (f < 0) return;
      const text = loud(w),
        W = 560 + Math.max(0, text.length - 9) * 32,
        size = kit.fit(text, 'Bangers', W - 90, 148),
        open = seq(f, [0.2, 0.62, 1.06, 0.97, 1]);
      ctx.save();
      ctx.translate(Math.sin(t * 2.2 + i * 0.6) * 7, (i - n / 2) * H);
      ctx.scale(1, open);
      box(ctx, W, H, 0, SHADE, -W / 2 + 7, 8);
      box(ctx, W, H, 0, colors.foil, -W / 2, 0);
      box(ctx, W, H - 40, 0, [colors.a, colors.b, colors.c][(card.index + i) % 3], -W / 2, 20);
      for (const y of [6, H - 14]) for (let x = -W / 2 + 6; x < W / 2 - 6; x += 16) box(ctx, 8, 8, 0, 'rgba(0,0,0,.16)', x, y);
      ctx.beginPath();
      ctx.moveTo(-W / 2, 20);
      ctx.lineTo(-W / 2 + 90, 20);
      ctx.lineTo(-W / 2 + 20, H - 20);
      ctx.lineTo(-W / 2, H - 20);
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ctx.fill();
      kit.font('Bangers', size);
      ctx.translate(0, H / 2);
      ctx.rotate(-0.04);
      put(ctx, text, size, { fill: colors.text, edge: 'rgba(0,0,0,.55)', width: 12 });
      ctx.restore();
    });
  },
};
