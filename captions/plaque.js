import { loud, box, SHADE } from './_parts.js';

export default {
  name: 'Plaque',
  author: 'Kiel',
  about: 'Letters are cut into brass, stroke by stroke, and light runs across the metal.',
  fonts: ['OldStandardBold'],
  words: 4,
  colors: { brass: '#c9a24b', light: '#f4dd9b', cut: '#4a3410' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'OldStandardBold', size: 118, max: 730, text: loud, leading: 1.2 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 130,
      H = l.rows.length * l.leading + 90;
    box(ctx, W, H, 10, SHADE, -W / 2 + 6, -H / 2 + 12);
    const at = (((t * 0.45 + card.index * 0.3) % 1.6) - 0.3) * W - W / 2,
      g = ctx.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
    const p = kit.clamp((at + W / 2) / W);
    g.addColorStop(0, colors.brass);
    g.addColorStop(kit.clamp(p - 0.12), colors.brass);
    g.addColorStop(p, colors.light);
    g.addColorStop(kit.clamp(p + 0.12), colors.brass);
    g.addColorStop(1, colors.brass);
    box(ctx, W, H, 10, g);
    ctx.strokeStyle = colors.cut;
    ctx.lineWidth = 4;
    box(ctx, W - 30, H - 30, 4);
    ctx.stroke();
    for (const x of [-1, 1]) for (const y of [-1, 1]) (ctx.beginPath(), ctx.arc(x * (W / 2 - 38), y * (H / 2 - 36), 9, 0, 7), (ctx.fillStyle = colors.cut), ctx.fill());
    kit.font('OldStandardBold', l.size);
    l.boxes.forEach((b) => {
      const k = kit.ramp(t, b.word.start, 0.16);
      if (!k) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 6, b.y - 140, (b.w + 12) * k, 190);
      ctx.clip();
      ctx.fillStyle = colors.light;
      ctx.fillText(b.text, b.x + 3, b.y + 4);
      ctx.fillStyle = colors.cut;
      ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    });
  },
};
