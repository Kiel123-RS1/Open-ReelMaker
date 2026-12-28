import { loud, seq, letters, SHADE } from './_parts.js';

export default {
  name: 'Noodle Soup',
  author: 'Kiel',
  about: 'Letter noodles float up through the broth and drift about in the bowl.',
  fonts: ['RubikBold'],
  words: 3,
  colors: { broth: '#e08a2e', bowl: '#f5f1e8', rim: '#2f6690', noodle: '#fff3cf' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'RubikBold', size: 124, max: 690, text: loud, leading: 1.16 }),
      H = Math.max(2, l.rows.length) * l.leading + 130;
    const oval = (w, h, c, dy = 0) => {
      ctx.beginPath();
      ctx.ellipse(0, dy, w, h, 0, 0, 7);
      ctx.fillStyle = c;
      ctx.fill();
    };
    oval(452, H / 2 + 26, SHADE, 14);
    oval(450, H / 2 + 24, colors.rim);
    oval(438, H / 2 + 12, colors.bowl);
    oval(414, H / 2 - 8, colors.broth);
    for (let k = 0; k < 9; k++) {
      const x = (kit.rand(card.index, k) - 0.5) * 660,
        y = (kit.rand(card.index, k, 'y') - 0.5) * (H - 120);
      ctx.beginPath();
      ctx.arc(x + Math.sin(t + k) * 8, y, 12 + kit.rand(k) * 16, 0, 7);
      ctx.fillStyle = k % 3 ? 'rgba(255,214,120,.5)' : '#5b9b4b';
      ctx.fill();
    }
    kit.font('RubikBold', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y);
      for (const c of letters(ctx, b.text)) {
        const q = f - c.i * 0.6;
        if (q < 0) continue;
        ctx.save();
        ctx.translate(c.x + Math.sin(t * 1.6 + c.i * 2) * 4, Math.sin(t * 2.1 + c.i * 1.1 + b.word.n) * 7 - l.size * 0.35);
        ctx.rotate(Math.sin(t * 1.3 + c.i * 1.7) * 0.1);
        const k = seq(q, [0.6, 0.86, 1.05, 1]);
        ctx.scale(k, k);
        ctx.globalAlpha = seq(q, [0.35, 0.7, 1]);
        ctx.fillStyle = 'rgba(120,55,10,.5)';
        ctx.fillText(c.c, -c.w / 2 + 2, l.size * 0.35 + 7);
        ctx.fillStyle = colors.noodle;
        ctx.fillText(c.c, -c.w / 2, l.size * 0.35);
        ctx.restore();
      }
      ctx.restore();
    });
  },
};
