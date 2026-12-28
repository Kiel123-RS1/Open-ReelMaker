import { bare, seq, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Magnifier',
  author: 'Kiel',
  about: 'Small print fills the line and a lens slides over it, blowing up the word being said.',
  fonts: ['Crimson Text'],
  words: 5,
  colors: { paper: '#fbf8ef', ink: '#2a2723', rim: '#22262b', glass: '#ffffff' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Crimson Text', size: 70, max: 760, leading: 1.6 }),
      W = 880,
      H = Math.max(330, l.rows.length * l.leading + 150),
      n = kit.now(card, t),
      a = l.boxes[Math.max(0, n - 1)],
      b = l.boxes[n],
      k = seq(kit.frames(t, b.word.start), [0.35, 0.75, 0.96, 1]),
      text = bare(b.word),
      size = kit.fit(text, 'Crimson Text', 560, 170);
    box(ctx, W, H, 6, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 6, colors.paper);
    kit.font('Crimson Text', l.size);
    l.boxes.forEach((q) => ((ctx.fillStyle = colors.ink), (ctx.globalAlpha = 0.7), ctx.fillText(q.text, q.x, q.y)));
    ctx.globalAlpha = 1;
    kit.font('Crimson Text', size);
    const R = Math.max(130, kit.width(text) / 2 + 54),
      keep = (x) => Math.max(-450 + R, Math.min(450 - R, x)),
      x = kit.mix(keep(a.x + a.w / 2), keep(b.x + b.w / 2), k),
      y = kit.mix(a.y, b.y, k) - 22;
    ctx.save();
    ctx.translate(x, y);
    line(ctx, [[R * 0.7, 94], [R * 0.7 + 90, 200]], colors.rim, 34);
    ctx.beginPath();
    ctx.ellipse(0, 0, R + 9, 134, 0, 0, 7);
    ctx.fillStyle = colors.rim;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, R - 6, 119, 0, 0, 7);
    ctx.fillStyle = colors.glass;
    ctx.fill();
    kit.font('Crimson Text', size);
    put(ctx, text, size, { fill: colors.ink });
    ctx.beginPath();
    ctx.ellipse(0, 0, R - 26, 100, 0, Math.PI * 1.08, Math.PI * 1.4);
    ctx.strokeStyle = 'rgba(120,170,210,.55)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.restore();
  },
};
