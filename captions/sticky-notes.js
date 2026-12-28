import { bare, seq, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Sticky Notes',
  author: 'Kiel',
  about: 'Square paper notes slapped up one over the other, with their bottom edge lifting.',
  fonts: ['GochiHand'],
  words: 2,
  colors: { a: '#ffe46b', b: '#ff9ec4', c: '#9be8d0', ink: '#22252b' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const list = card.words.map((w, i) => ({ w, i, f: kit.frames(t, w.start), x: (i - (card.words.length - 1) / 2) * 415, y: (i % 2 ? 26 : -26) * (card.words.length > 1) }));
    list.forEach((b) => {
      if (b.f < 0) return;
      const k = seq(b.f, [1.5, 1.16, 0.97, 1]),
        lift = seq(b.f, [60, 46, 8, 34, 24, 28]),
        text = bare(b.w),
        size = kit.fit(text, 'GochiHand', 350, 190);
      on(ctx, b, () => {
        const S = 400;
        ctx.fillStyle = SHADE;
        ctx.beginPath();
        ctx.moveTo(-S / 2 + 8, -S / 2 + 10);
        ctx.lineTo(S / 2 + 6, -S / 2 + 10);
        ctx.lineTo(S / 2 + 16, S / 2 + 22);
        ctx.quadraticCurveTo(0, S / 2 - 4, -S / 2 - 4, S / 2 + 24);
        ctx.fill();
        ctx.fillStyle = [colors.a, colors.b, colors.c][(card.index + b.i) % 3];
        ctx.beginPath();
        ctx.moveTo(-S / 2, -S / 2);
        ctx.lineTo(S / 2, -S / 2);
        ctx.lineTo(S / 2, S / 2);
        ctx.quadraticCurveTo(0, S / 2 - lift, -S / 2, S / 2);
        ctx.fill();
        box(ctx, S, 58, 0, 'rgba(0,0,0,.07)', -S / 2, -S / 2);
        kit.font('GochiHand', size);
        put(ctx, text, size, { fill: colors.ink, y: 14 });
      }, { k, r: (kit.rand(card.index, b.i, 'r') - 0.5) * 0.2 });
    });
  },
};
