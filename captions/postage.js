import { seq, tiles, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Postage',
  author: 'Kiel',
  about: 'Words on perforated stamps, cancelled with a wavy postmark once the line is done.',
  fonts: ['OldStandardBold'],
  words: 3,
  colors: { a: '#2f6f73', b: '#b5452c', c: '#6b5b2e', paper: '#f6efe0', mark: '#26221f' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const list = tiles(s, { family: 'OldStandardBold', size: 118, px: 62, py: 46, gap: 14, row: 14 });
    list.forEach((b) => {
      if (b.f < 0) return;
      on(ctx, b, () => {
        const edge = (dx, dy, fill) => {
          ctx.fillStyle = fill;
          box(ctx, b.W, b.H, 0, fill, -b.W / 2 + dx, -b.H / 2 + dy);
          const r = 8;
          for (let x = -b.W / 2 + r; x <= b.W / 2; x += 22) for (const y of [-b.H / 2, b.H / 2]) (ctx.beginPath(), ctx.arc(x + dx, y + dy, r, 0, 7), ctx.fill());
          for (let y = -b.H / 2 + r; y <= b.H / 2; y += 22) for (const x of [-b.W / 2, b.W / 2]) (ctx.beginPath(), ctx.arc(x + dx, y + dy, r, 0, 7), ctx.fill());
        };
        edge(4, 9, SHADE);
        edge(0, 0, colors.paper);
        box(ctx, b.W - 36, b.H - 36, 0, [colors.a, colors.b, colors.c][(card.index + b.i) % 3]);
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.lineWidth = 3;
        ctx.strokeRect(-b.W / 2 + 28, -b.H / 2 + 28, b.W - 56, b.H - 56);
        kit.font('OldStandardBold', b.size);
        put(ctx, b.text, b.size, { fill: colors.paper });
      }, { r: (kit.rand(card.index, b.i) - 0.5) * 0.1, k: seq(b.f, [1.2, 1.05, 1]), dy: seq(b.f, [-30, -8, 0]) });
    });
    const end = list.at(-1),
      f = kit.frames(t, end.w.start + 0.24);
    if (f < 0) return;
    ctx.save();
    ctx.globalAlpha = seq(f, [0.9, 0.62]);
    ctx.translate(end.x + end.W / 2 - 60, end.y - end.H / 2 + 10);
    ctx.rotate(-0.16);
    ctx.strokeStyle = colors.mark;
    ctx.lineWidth = 6;
    for (const r of [82, 58]) (ctx.beginPath(), ctx.arc(0, 0, r, 0, 7), ctx.stroke());
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      for (let x = 86; x < 250; x += 10) ctx.lineTo(-x, -36 + k * 24 + Math.sin(x / 17) * 8);
      ctx.stroke();
    }
    ctx.restore();
  },
};
