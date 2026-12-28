import { tiles, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Scratch Card',
  author: 'Kiel',
  about: 'A coin rubs the silver off to show each word underneath.',
  fonts: ['LilitaOne'],
  words: 3,
  colors: { card: '#e63946', win: '#fff3b0', ink: '#7a1020', silver: '#b9bec6' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    const list = tiles(s, { family: 'LilitaOne', size: 128, px: 46, py: 26, gap: 18, row: 18 }),
      W = Math.max(...list.map((b) => Math.abs(b.x) + b.W / 2)) * 2 + 60,
      H = list.at(-1).y - list[0].y + list[0].H + 60;
    box(ctx, W, H, 24, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 24, colors.card);
    list.forEach((b) => {
      on(ctx, b, () => {
        box(ctx, b.W, b.H, 14, colors.win);
        kit.font('LilitaOne', b.size);
        put(ctx, b.text, b.size, { fill: colors.ink });
        const n = Math.max(4, Math.round(b.W / 46)),
          k = Math.min(n * 2, b.f < 0 ? 0 : 1 + b.f * n * 0.3);
        if (k >= n * 2) return;
        const foil = kit.layer(`foil${card.index}.${b.i}.${Math.floor(k * 2)}${colors.silver}`, b.W, b.H, (g) => {
          g.fillStyle = colors.silver;
          g.beginPath();
          g.roundRect(0, 0, b.W, b.H, 14);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,.35)';
          for (let q = 0; q < b.W; q += 26) g.fillRect(q, 0, 9, b.H);
          g.globalCompositeOperation = 'destination-out';
          g.lineWidth = b.H * 0.46;
          g.lineCap = g.lineJoin = 'round';
          g.beginPath();
          for (let q = 0; q <= Math.floor(k); q++) g.lineTo((q / (n * 2)) * (b.W + 60) - 20, q % 2 ? b.H - 14 : 14);
          if (k > 0) g.stroke();
        });
        kit.put(foil, -b.W / 2, -b.H / 2);
        if (b.f >= 0) {
          const q = Math.floor(k);
          ctx.beginPath();
          ctx.arc((q / (n * 2)) * (b.W + 60) - 20 - b.W / 2, (q % 2 ? 1 : -1) * (b.H / 2 - 14), 34, 0, 7);
          ctx.fillStyle = '#d9a441';
          ctx.fill();
          ctx.strokeStyle = '#8a5f17';
          ctx.lineWidth = 6;
          ctx.stroke();
        }
      });
    });
  },
};
