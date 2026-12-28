import { loud, seq, tiles, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Licence Plate',
  author: 'Kiel',
  about: 'Pressed metal plates drop onto their screws and rattle until they are still.',
  fonts: ['Barlow Condensed'],
  words: 3,
  colors: { plate: '#f4f6f2', edge: '#1d5c3a', ink: '#1d5c3a' },
  draw(s) {
    const { ctx, colors, kit } = s;
    tiles(s, { family: 'Barlow Condensed', size: 144, px: 60, py: 30, gap: 18, row: 18, text: loud }).forEach((b) => {
      if (b.f < 0) return;
      on(ctx, b, () => {
        box(ctx, b.W, b.H, 20, SHADE, -b.W / 2 + 5, -b.H / 2 + 10);
        box(ctx, b.W, b.H, 20, colors.plate);
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = 7;
        box(ctx, b.W - 20, b.H - 20, 14);
        ctx.stroke();
        kit.font('Barlow Condensed', b.size);
        put(ctx, b.text, b.size, { fill: 'rgba(255,255,255,1)', x: -4, y: -4 });
        put(ctx, b.text, b.size, { fill: 'rgba(0,0,0,.28)', x: 4, y: 5 });
        put(ctx, b.text, b.size, { fill: colors.ink });
        for (const x of [-1, 1]) (ctx.beginPath(), ctx.arc(x * (b.W / 2 - 30), -b.H / 2 + 28, 9, 0, 7), (ctx.fillStyle = '#8d949a'), ctx.fill());
      }, { dy: seq(b.f, [-130, -50, 0, -14, 0]), r: seq(b.f, [0.1, 0.05, -0.05, 0.035, -0.022, 0.012, -0.006, 0]) });
    });
  },
};
