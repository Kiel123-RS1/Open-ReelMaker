import { bare, seq, box, line, SHADE } from './_parts.js';

export default {
  name: 'Spreadsheet',
  author: 'Kiel',
  about: 'Each word lands in its own cell, and the selection box hops along with the voice.',
  fonts: ['Inter'],
  words: 3,
  colors: { paper: '#ffffff', grid: '#d3d7db', head: '#eef1f3', pick: '#1a7f4b', ink: '#1c1f22' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      long = card.words.map((w) => Math.max(5, bare(w).length)),
      sum = long.reduce((a, b) => a + b, 0),
      W = 820,
      now = kit.now(card, t),
      rowH = 122,
      left = -W / 2 + 34;
    box(ctx, W + 76, rowH * 3 + 62, 8, SHADE, -W / 2 - 34, -rowH * 1.5 - 50);
    box(ctx, W + 76, rowH * 3 + 62, 8, colors.paper, -W / 2 - 40, -rowH * 1.5 - 62);
    box(ctx, W + 76, 62, 0, colors.head, -W / 2 - 40, -rowH * 1.5 - 62);
    box(ctx, 74, rowH * 3, 0, colors.head, -W / 2 - 40, -rowH * 1.5);
    let x = left;
    const cols = card.words.map((w, i) => {
      const q = { x, w: ((W + 2) * long[i]) / sum };
      x += q.w;
      return q;
    });
    kit.font('Inter', 38, 600);
    cols.forEach((c, i) => {
      line(ctx, [[c.x, -rowH * 1.5 - 62], [c.x, rowH * 1.5]], colors.grid, 3);
      ctx.fillStyle = i === now ? colors.pick : '#6b7278';
      ctx.fillText('ABC'[i], c.x + c.w / 2 - 13, -rowH * 1.5 - 18);
    });
    for (let r = 0; r < 4; r++) {
      line(ctx, [[-W / 2 - 40, (r - 1.5) * rowH], [W / 2 + 36, (r - 1.5) * rowH]], colors.grid, 3);
      if (r < 3) ((ctx.fillStyle = r === 1 ? colors.pick : '#6b7278'), ctx.fillText(card.index + r + 1, -W / 2 - 18, (r - 1) * rowH + 13));
    }
    const write = (c, y, dim) =>
      c?.words.forEach((w, i) => {
        if (!cols[i] || (!dim && !kit.said(w, t))) return;
        const text = bare(w),
          size = kit.fit(text, 'Inter', cols[i].w - 34, 84, 600);
        kit.font('Inter', size, 600);
        ctx.fillStyle = dim ? '#aab0b5' : colors.ink;
        ctx.fillText(text, cols[i].x + 18, y + size * 0.35);
      });
    write(card.prev, -rowH, true);
    write(card, 0, false);
    const a = cols[Math.max(0, now - 1)],
      b = cols[now],
      k = seq(kit.frames(t, card.words[now].start), [0.5, 0.9, 1]);
    ctx.strokeStyle = colors.pick;
    ctx.lineWidth = 8;
    ctx.strokeRect(kit.mix(a.x, b.x, k), -rowH / 2, kit.mix(a.w, b.w, k), rowH);
    box(ctx, 18, 18, 0, colors.pick, kit.mix(a.x + a.w, b.x + b.w, k) - 9, rowH / 2 - 9);
  },
};
