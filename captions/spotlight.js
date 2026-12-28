import { seq, box } from './_parts.js';

export default {
  name: 'Spotlight',
  author: 'Kiel',
  about: 'Words stand in the dark on a stage until a round light swings over to them.',
  fonts: ['Gloock'],
  words: 4,
  colors: { dark: '#0d0d12', light: '#fff3cf', dim: '#2b2b36', ink: '#1a140a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Gloock', size: 138, max: 780, leading: 1.24 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 140,
      H = l.rows.length * l.leading + 90,
      n = kit.now(card, t),
      a = l.boxes[Math.max(0, n - 1)],
      b = l.boxes[n],
      k = n ? seq(kit.frames(t, b.word.start), [0.3, 0.68, 0.95, 1.05, 1.02, 1]) : 1,
      x = kit.mix(a.x + a.w / 2, b.x + b.w / 2, k),
      y = kit.mix(a.y, b.y, k) - l.size * 0.33,
      R = kit.mix(a.w, b.w, kit.clamp(k)) / 2 + 60;
    kit.font('Gloock', l.size);
    const words = (c) => {
      ctx.fillStyle = c;
      l.boxes.forEach((q) => ctx.fillText(q.text, q.x, q.y));
    };
    box(ctx, W, H, 24, colors.dark);
    words(colors.dim);
    l.boxes.slice(0, n).forEach((q) => ((ctx.fillStyle = '#8d876f'), ctx.fillText(q.text, q.x, q.y)));
    ctx.save();
    box(ctx, W, H, 24);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(x, y, R, l.size * 0.72, 0, 0, 7);
    ctx.fillStyle = colors.light;
    ctx.fill();
    ctx.clip();
    words(colors.ink);
    ctx.restore();
  },
};
