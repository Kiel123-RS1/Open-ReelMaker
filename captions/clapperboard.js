import { seq, box, line, SHADE } from './_parts.js';

export default {
  name: 'Clapperboard',
  author: 'Kiel',
  about: 'The slate snaps shut on the first word and the line is chalked in below.',
  fonts: ['PermanentMarker'],
  words: 3,
  colors: { slate: '#1d2023', white: '#f7f7f2', chalk: '#ffffff' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const f = kit.frames(t, card.words[0].start),
      W = 820,
      l = kit.lines(card.words, { family: 'PermanentMarker', size: 116, max: 720, leading: 1.06 }),
      H = l.rows.length * l.leading + 110,
      a = -seq(f, [0.5, 0.3, 0.02, 0, 0.05, 0]);
    box(ctx, W, H + 90, 12, SHADE, -W / 2 + 6, -H / 2 - 32);
    box(ctx, W, H, 12, colors.slate, -W / 2, -H / 2 + 46);
    const bar = (y) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-W / 2, y, W, 54);
      ctx.clip();
      box(ctx, W, 54, 0, colors.slate, -W / 2, y);
      for (let x = -W / 2 - 60; x < W / 2; x += 130) {
        ctx.beginPath();
        [[x, y + 54], [x + 65, y + 54], [x + 110, y], [x + 45, y]].forEach(([p, q]) => ctx.lineTo(p, q));
        ctx.fillStyle = colors.white;
        ctx.fill();
      }
      ctx.restore();
    };
    bar(-H / 2 - 4);
    ctx.save();
    ctx.translate(-W / 2, -H / 2 - 4);
    ctx.rotate(a);
    ctx.translate(W / 2, 0);
    bar(-58);
    ctx.restore();
    kit.font('PermanentMarker', l.size);
    l.boxes.forEach((b) => {
      const k = kit.ramp(t, b.word.start, 0.14);
      if (!k) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 10, -H, (b.w + 20) * k, H * 3);
      ctx.clip();
      ctx.fillStyle = colors.chalk;
      ctx.fillText(b.text, b.x, b.y + 48);
      ctx.restore();
    });
    line(ctx, [[-W / 2 + 30, H / 2 + 14], [W / 2 - 30, H / 2 + 14]], 'rgba(255,255,255,.35)', 4);
  },
};
