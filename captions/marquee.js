import { loud, seq, letters, box, line, SHADE } from './_parts.js';

export default {
  name: 'Marquee',
  author: 'Kiel',
  about: 'Black letters clipped to a lit cinema board, with bulbs chasing round the edge.',
  fonts: ['LeagueGothic'],
  words: 4,
  colors: { board: '#fff6d8', ink: '#17130d', frame: '#b3261e', bulb: '#ffd75a' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'LeagueGothic', size: 178, max: 780, text: loud, leading: 0.98, gap: 0.22 }),
      W = Math.max(520, Math.max(...l.rows.map((r) => r.width)) + 130),
      H = l.rows.length * l.leading + 116;
    box(ctx, W, H, 14, SHADE, -W / 2 + 6, -H / 2 + 12);
    box(ctx, W, H, 14, colors.frame);
    box(ctx, W - 76, H - 76, 4, colors.board);
    const nx = Math.round(W / 52),
      ny = Math.round(H / 52),
      spots = [];
    for (let i = 0; i < nx; i++) spots.push([-W / 2 + 19 + (i * (W - 38)) / nx, -H / 2 + 19]);
    for (let i = 0; i < ny; i++) spots.push([W / 2 - 19, -H / 2 + 19 + (i * (H - 38)) / ny]);
    for (let i = nx; i > 0; i--) spots.push([-W / 2 + 19 + (i * (W - 38)) / nx, H / 2 - 19]);
    for (let i = ny; i > 0; i--) spots.push([-W / 2 + 19, -H / 2 + 19 + (i * (H - 38)) / ny]);
    const step = Math.floor(t * 7);
    spots.forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, 7);
      ctx.fillStyle = (i + 300 - step) % 3 ? '#7c4a1a' : colors.bulb;
      ctx.fill();
    });
    kit.font('LeagueGothic', l.size);
    l.rows.forEach((r) => line(ctx, [[-W / 2 + 40, r[0].y + 8], [W / 2 - 40, r[0].y + 8]], 'rgba(23,19,13,.25)', 4));
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y);
      for (const c of letters(ctx, b.text)) {
        const q = f - c.i;
        if (q < 0) continue;
        ctx.save();
        ctx.translate(c.x, seq(q, [-20, 0]));
        ctx.rotate((kit.rand(b.word.n, c.i) - 0.5) * 0.05);
        ctx.fillStyle = colors.ink;
        ctx.fillText(c.c, -c.w / 2, 0);
        ctx.restore();
      }
      ctx.restore();
    });
  },
};
