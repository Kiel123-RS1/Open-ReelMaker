import { seq, tiles, on, put, box, SHADE } from './_parts.js';

export default {
  name: 'Jeepney',
  author: 'Kiel',
  about: 'A painted route board: chrome trim, stars and a word that slams in from the side.',
  fonts: ['Shrikhand'],
  words: 2,
  colors: { a: '#e4002b', b: '#0047ab', c: '#ffcf00', text: '#ffffff' },
  draw(s) {
    const { ctx, card, colors, kit } = s;
    tiles(s, { family: 'Shrikhand', size: 146, px: 92, py: 32, gap: 10, row: 20 }).forEach((b) => {
      if (b.f < 0) return;
      const main = (card.index + b.i) % 2 ? colors.b : colors.a,
        other = (card.index + b.i) % 2 ? colors.a : colors.b,
        d = b.i % 2 ? 1 : -1;
      on(ctx, b, () => {
        box(ctx, b.W, b.H, 18, SHADE, -b.W / 2 + 6, -b.H / 2 + 12);
        const g = ctx.createLinearGradient(0, -b.H / 2, 0, b.H / 2);
        [['#ffffff', 0], ['#9aa4ad', 0.45], ['#5f6870', 0.52], ['#e8edf0', 1]].forEach(([c, p]) => g.addColorStop(p, c));
        box(ctx, b.W, b.H, 18, g);
        ctx.save();
        box(ctx, b.W - 24, b.H - 24, 10, main);
        ctx.clip();
        for (const q of [-1, 1]) {
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.moveTo(q * (b.W / 2 + 20), -b.H / 2 + k * 26 - 30);
            ctx.lineTo(q * (b.W / 2 - 70 + k * 14), 0);
            ctx.lineTo(q * (b.W / 2 + 20), b.H / 2 - k * 26 + 30);
            ctx.fillStyle = [other, colors.c, colors.text][k];
            ctx.fill();
          }
        }
        ctx.restore();
        kit.font('Shrikhand', b.size);
        put(ctx, b.text, b.size, { fill: 'rgba(0,0,0,.5)', x: 6, y: 7 });
        put(ctx, b.text, b.size, { fill: colors.text, edge: '#1a1a1a', width: 10 });
      }, { dx: seq(b.f, [560, 250, 60, -26, 8, 0]) * d, kx: seq(b.f, [1.2, 1.12, 1.04, 0.95, 1.01, 1]) });
    });
  },
};
