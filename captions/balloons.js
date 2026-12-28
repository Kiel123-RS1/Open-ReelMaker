import { bare, seq, put } from './_parts.js';

export default {
  name: 'Balloons',
  author: 'Kiel',
  about: 'Each letter rides its own balloon. They bob up from below and tug at their strings.',
  fonts: ['Paytone One'],
  words: 1,
  colors: { a: '#ff4d6d', b: '#ffb703', c: '#06a77d', d: '#3a86ff', text: '#ffffff' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const text = [...bare(card.words[0])],
      step = Math.min(150, 880 / text.length),
      R = step * 0.56,
      f = kit.frames(t, card.words[0].start);
    if (f < 0) return;
    text.forEach((c, i) => {
      const q = f - i,
        up = q < 0 ? 1 : seq(q, [0.6, 0.32, 0.12, -0.05, -0.08, -0.03, 0]);
      if (q < 0) return;
      const x = (i - (text.length - 1) / 2) * step,
        y = up * 300 + Math.sin(t * 3.2 + i * 1.3) * 9 + (i % 2 ? 16 : -16) - 30;
      ctx.beginPath();
      ctx.moveTo(x, y + R * 1.2);
      ctx.quadraticCurveTo(x + Math.sin(t * 3 + i) * 24, y + R * 2.2, x * 0.6, 250);
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 3 + i) * 0.06);
      ctx.beginPath();
      ctx.ellipse(0, 0, R, R * 1.18, 0, 0, 7);
      ctx.moveTo(-9, R * 1.3);
      ctx.lineTo(0, R * 1.12);
      ctx.lineTo(9, R * 1.3);
      ctx.fillStyle = [colors.a, colors.b, colors.c, colors.d][(i + card.index) % 4];
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-R * 0.42, -R * 0.62, R * 0.13, R * 0.26, 0.5, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.fill();
      kit.font('Paytone One', R * 1.36);
      put(ctx, c, R * 1.36, { fill: colors.text });
      ctx.restore();
    });
  },
};
