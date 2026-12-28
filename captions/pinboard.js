import { bare, seq, on, put, box, line, SHADE } from './_parts.js';

export default {
  name: 'Pinboard',
  author: 'Kiel',
  about: 'Cards pinned to the wall, with red thread pulled tight from one word to the next.',
  fonts: ['Courier Prime'],
  words: 4,
  colors: { card: '#fbf7ea', ink: '#22201c', pin: '#d62828' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const list = card.words.map((w, i) => {
      const text = bare(w),
        size = kit.fit(text, 'Courier Prime', text.length > 11 ? 600 : 350, 96);
      kit.font('Courier Prime', size);
      const n = card.words.length;
      return { w, i, text, size, W: kit.width(text) + 70, H: 150, x: n === 1 ? 0 : (i % 2 ? 1 : -1) * (text.length > 11 ? 110 : 205), y: (i - (n - 1) / 2) * 135, f: kit.frames(t, w.start) };
    });
    list.forEach((b) => {
      if (b.f < 0) return;
      on(ctx, b, () => {
        box(ctx, b.W, b.H, 3, SHADE, -b.W / 2 + 6, -b.H / 2 + 11);
        box(ctx, b.W, b.H, 3, colors.card);
        line(ctx, [[-b.W / 2 + 12, -b.H / 2 + 34], [b.W / 2 - 12, -b.H / 2 + 34]], 'rgba(214,40,40,.4)', 3);
        kit.font('Courier Prime', b.size);
        put(ctx, b.text, b.size, { fill: colors.ink, y: 18 });
      }, { r: (kit.rand(card.index, b.i) - 0.5) * 0.17, k: seq(b.f, [1.25, 1.06, 1]) });
    });
    const pin = (b) => [b.x, b.y - b.H / 2 + 16];
    list.forEach((b, i) => {
      if (b.f < 0) return;
      const [x, y] = pin(b);
      if (i) {
        const [a, c] = pin(list[i - 1]),
          k = seq(b.f, [0.3, 0.7, 1]),
          sag = seq(b.f, [70, 60, 40, 6, -6, 3, 0]);
        ctx.beginPath();
        ctx.moveTo(a, c);
        ctx.quadraticCurveTo(a + ((x - a) * k) / 2, c + ((y - c) * k) / 2 + sag, a + (x - a) * k, c + (y - c) * k);
        ctx.strokeStyle = colors.pin;
        ctx.lineWidth = 6;
        ctx.stroke();
      }
    });
    list.forEach((b) => {
      if (b.f < 0) return;
      const [x, y] = pin(b);
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, 7);
      ctx.fillStyle = colors.pin;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 5, y - 6, 5, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.fill();
    });
  },
};
