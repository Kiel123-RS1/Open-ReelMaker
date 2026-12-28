import { box, line, SHADE } from './_parts.js';

export default {
  name: 'Search',
  author: 'Kiel',
  about: 'Words are typed into a search field while matching guesses drop open below.',
  fonts: ['Inter'],
  words: 5,
  colors: { field: '#ffffff', ink: '#1c1d21', dim: '#8a8f98', mark: '#1a73e8' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const said = card.words.filter((w) => kit.said(w, t)),
      last = said.at(-1);
    if (!last) return;
    const f = kit.frames(t, last.start),
      text = said.map((w) => (w === last ? w.text.slice(0, 1 + f) : w.text)).join(' '),
      full = card.words.map((w) => w.text).join(' '),
      size = kit.fit(full, 'Inter', 690, 82, 500),
      W = 890,
      rows = Math.min(2, said.length - 1),
      H = 142;
    box(ctx, W, H + rows * 96 + (rows ? 20 : 0), 44, SHADE, -W / 2 + 5, -H / 2 + 11);
    box(ctx, W, H + rows * 96 + (rows ? 20 : 0), 44, colors.field, -W / 2, -H / 2);
    ctx.strokeStyle = colors.dim;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(-W / 2 + 68, -6, 24, 0, 7);
    ctx.stroke();
    line(ctx, [[-W / 2 + 86, 12], [-W / 2 + 106, 32]], colors.dim, 9);
    kit.font('Inter', size, 500);
    ctx.fillStyle = colors.ink;
    ctx.fillText(text, -W / 2 + 136, size * 0.35);
    if (Math.floor(t * 3) % 2 || f < 5) box(ctx, 6, size, 0, colors.mark, -W / 2 + 144 + kit.width(text), -size / 2);
    ctx.beginPath();
    ctx.rect(-W / 2, -H / 2, W - 40, 600);
    ctx.clip();
    for (let r = 0; r < rows; r++) {
      const start = card.words.slice(0, r + 1).map((w) => w.text).join(' ');
      kit.font('Inter', Math.min(size, 58), 500);
      const y = H / 2 + 26 + r * 96 + 48;
      line(ctx, [[-W / 2 + 44, y - 52], [W / 2 - 44, y - 52]], 'rgba(0,0,0,.09)', 3);
      ctx.fillStyle = colors.ink;
      ctx.fillText(start, -W / 2 + 136, y + 14);
      ctx.fillStyle = 'rgba(0,0,0,.12)';
      for (let q = 0; q < 2; q++) box(ctx, 90 + kit.rand(card.index, r, q) * 90, 30, 15, 'rgba(0,0,0,.12)', -W / 2 + 156 + kit.width(start) + q * 190, y - 18);
    }
  },
};
