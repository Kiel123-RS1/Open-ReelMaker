import { loud, seq, put } from './_parts.js';

export default {
  name: 'Banderitas',
  author: 'Kiel',
  about: 'One letter to a flag, strung across the street and lifting in the wind.',
  fonts: ['LilitaOne'],
  words: 2,
  colors: { a: '#f94144', b: '#f9c74f', c: '#43aa8b', d: '#277da1', text: '#ffffff', cord: '#2b2118' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length;
    card.words.forEach((w, r) => {
      const f = kit.frames(t, w.start);
      if (f < 0) return;
      const text = [...loud(w)],
        step = Math.min(112, 860 / text.length),
        y = (r - (n - 1) / 2) * 220 - 70,
        wide = step * text.length,
        sag = (q) => 40 * (1 - (2 * q - 1) ** 2);
      ctx.beginPath();
      for (let q = -0.15; q <= 1.16; q += 0.05) ctx.lineTo((q - 0.5) * wide, y + sag(q));
      ctx.strokeStyle = colors.cord;
      ctx.lineWidth = 6;
      ctx.stroke();
      text.forEach((c, i) => {
        const q = f - i * 0.7;
        if (q < 0) return;
        const p = (i + 0.5) / text.length;
        ctx.save();
        ctx.translate((p - 0.5) * wide, y + sag(p));
        ctx.rotate(Math.sin(t * 4 + i * 0.9 + r) * 0.09);
        ctx.scale(1, seq(q, [0.3, 0.8, 1.08, 1]) + Math.sin(t * 5 + i) * 0.03);
        const W = step * 0.94,
          H = step * 1.5;
        ctx.beginPath();
        [[-W / 2, 0], [W / 2, 0], [W / 2, H * 0.66], [0, H], [-W / 2, H * 0.66]].forEach(([a, b]) => ctx.lineTo(a, b));
        ctx.fillStyle = [colors.a, colors.b, colors.c, colors.d][(i + r + card.index) % 4];
        ctx.fill();
        kit.font('LilitaOne', step * 0.92);
        put(ctx, c, step * 0.92, { fill: colors.text, edge: 'rgba(0,0,0,.35)', width: step * 0.08, y: H * 0.4 });
        ctx.restore();
      });
    });
  },
};
