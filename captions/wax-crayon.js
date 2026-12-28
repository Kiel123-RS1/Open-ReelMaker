import { box, SHADE } from './_parts.js';

export default {
  name: 'Wax Crayon',
  author: 'Kiel',
  about: 'Thick waxy letters scribbled in, with paper showing through the colour.',
  fonts: ['GochiHand'],
  words: 3,
  colors: { a: '#e63946', b: '#1d7874', c: '#f4a100', paper: '#fffdf5' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'GochiHand', size: 170, max: 780, leading: 0.98 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 120,
      H = l.rows.length * l.leading + 70;
    box(ctx, W, H, 4, SHADE, -W / 2 + 6, -H / 2 + 11);
    box(ctx, W, H, 4, colors.paper);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      const ink = [colors.a, colors.b, colors.c][b.word.n % 3],
        k = Math.min(6, 1 + Math.floor(f * 0.8)),
        w = b.w + 60,
        h = l.size * 1.5;
      const wax = kit.layer(`wax${card.index}.${b.word.i}.${k}${ink}`, w, h, (g) => {
        g.font = `${l.size}px "GochiHand"`;
        g.lineJoin = 'round';
        g.strokeStyle = g.fillStyle = '#000';
        g.lineWidth = l.size * 0.05;
        g.strokeText(b.text, 30, l.size * 1.05);
        g.fillText(b.text, 30, l.size * 1.05);
        g.globalCompositeOperation = 'source-in';
        g.strokeStyle = ink;
        g.lineWidth = 11;
        g.beginPath();
        // back and forth in one go, so a later layer never wipes out an earlier one
        for (let q = -10; q < (w / 14) * (k / 6) * 1.2; q++) {
          g.lineTo(q * 14 + kit.rand(b.word.n, q) * 9, h);
          g.lineTo(q * 14 + 40 + kit.rand(b.word.n, q, 'b') * 9, 0);
        }
        g.stroke();
      });
      kit.put(wax, b.x - 30, b.y - l.size * 1.05);
    });
  },
};
