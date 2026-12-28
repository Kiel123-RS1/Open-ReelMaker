import { loud, seq, tiles, on, put, SHADE } from './_parts.js';

export default {
  name: 'Ticket',
  author: 'Kiel',
  about: 'Paper tickets pulled off a roll, each torn at its perforation with a little jerk.',
  fonts: ['Saira Stencil One'],
  words: 3,
  colors: { paper: '#f3b63f', ink: '#3a1d0c' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    tiles(s, { family: 'Saira Stencil One', size: 112, px: 74, py: 30, gap: 10, row: 16, text: loud }).forEach((b) => {
      if (b.f < 0) return;
      const pull = seq(b.f, [-150, -96, -58, -44, -42, 10, 0]),
        r = b.f > 4 ? (kit.rand(card.index, b.i) - 0.5) * 0.09 : 0;
      on(ctx, b, () => {
        const cut = (dx, dy, fill) => {
          ctx.beginPath();
          const n = Math.round(b.H / 15),
            h = b.H / n;
          ctx.moveTo(-b.W / 2 + dx, -b.H / 2 + dy);
          ctx.lineTo(b.W / 2 + dx, -b.H / 2 + dy);
          for (let k = 0; k < n; k++) ctx.arc(b.W / 2 + dx, -b.H / 2 + dy + h * (k + 0.5), h * 0.36, -Math.PI / 2, Math.PI / 2, true);
          ctx.lineTo(-b.W / 2 + dx, b.H / 2 + dy);
          for (let k = n - 1; k >= 0; k--) ctx.arc(-b.W / 2 + dx, -b.H / 2 + dy + h * (k + 0.5), h * 0.36, Math.PI / 2, -Math.PI / 2, true);
          ctx.fillStyle = fill;
          ctx.fill();
        };
        cut(5, 9, SHADE);
        cut(0, 0, colors.paper);
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 4;
        ctx.strokeRect(-b.W / 2 + 30, -b.H / 2 + 14, b.W - 60, b.H - 28);
        kit.font('Saira Stencil One', b.size);
        put(ctx, b.text, b.size, { fill: colors.ink });
      }, { dx: pull, r });
    });
  },
};
