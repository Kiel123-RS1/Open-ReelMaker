import { box, line } from './_parts.js';

export default {
  name: 'Chalk',
  author: 'Kiel',
  about: 'Dusty chalk letters are written stroke by stroke, and crumbs fall from the end of the line.',
  fonts: ['CabinSketch'],
  words: 4,
  colors: { chalk: '#fdfdf7', board: 'rgba(28,48,42,.9)' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'CabinSketch', size: 136, max: 760, leading: 1.12 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 130,
      H = l.rows.length * l.leading + 70;
    box(ctx, W, H, 6, colors.board);
    ctx.globalAlpha = 0.09;
    for (let k = 0; k < 5; k++) line(ctx, [[-W / 2 + 40, -H / 2 + 40 + kit.rand(k) * (H - 80)], [W / 2 - 40, -H / 2 + 40 + kit.rand(k, 2) * (H - 80)]], '#fff', 46);
    ctx.globalAlpha = 1;
    kit.font('CabinSketch', l.size);
    l.boxes.forEach((b) => {
      const k = kit.ramp(t, b.word.start, Math.max(0.12, (b.word.end - b.word.start) * 0.75));
      if (!k) return;
      const end = b.x - 8 + (b.w + 16) * k;
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 8, b.y - 140, end - b.x + 8, 200);
      ctx.clip();
      ctx.fillStyle = colors.chalk;
      ctx.fillText(b.text, b.x, b.y);
      ctx.globalAlpha = 0.45;
      ctx.fillText(b.text, b.x + 2, b.y + 2);
      ctx.restore();
      if (k < 1) {
        ctx.save();
        ctx.translate(end, b.y - l.size * (0.1 + 0.5 * Math.abs(Math.sin(t * 40))));
        ctx.rotate(0.6);
        box(ctx, 26, 92, 8, colors.chalk, -13, -92);
        ctx.restore();
        for (let q = 0; q < 6; q++) {
          ctx.fillStyle = colors.chalk;
          ctx.fillRect(end + (kit.rand(q, b.word.n) - 0.5) * 60, b.y + ((t * 260 + q * 31) % 70), 5, 5);
        }
      }
    });
  },
};
