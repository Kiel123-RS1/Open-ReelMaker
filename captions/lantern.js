import { bare, seq, put, box, line, swing } from './_parts.js';

export default {
  name: 'Lantern',
  author: 'Kiel',
  about: 'Paper lanterns hang in a row and glow from inside when their word is said.',
  fonts: ['Yeseva'],
  words: 3,
  colors: { paper: '#f2683c', glow: '#ffd98a', cold: '#8f4632', text: '#fffaf0' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const n = card.words.length,
      long = card.words.map((w) => Math.max(5, bare(w).length)),
      sum = long.reduce((a, b) => a + b, 0),
      all = Math.min(900, n * 400);
    ctx.beginPath();
    ctx.moveTo(-520, -210);
    ctx.quadraticCurveTo(0, -140, 520, -210);
    ctx.strokeStyle = '#2a2320';
    ctx.lineWidth = 6;
    ctx.stroke();
    card.words.forEach((w, i) => {
      const W = (all * long[i]) / sum - 24,
        x = -all / 2 + (all * (long.slice(0, i).reduce((a, b) => a + b, 0) + long[i] / 2)) / sum,
        f = kit.frames(t, w.start),
        H = 250,
        lit = f >= 0 ? seq(f, [0.5, 0.9, 0.7, 1]) : 0,
        text = bare(w),
        size = kit.fit(text, 'Yeseva', W - 34, 122);
      ctx.save();
      ctx.translate(x, -210 + 70 * (1 - (x / 520) ** 2) * 0.5);
      ctx.rotate(Math.sin(t * 1.7 + i) * 0.025 + swing(t, w.start) * 0.05);
      line(ctx, [[0, 0], [0, 60]], '#2a2320', 6);
      ctx.translate(0, 60 + H / 2);
      if (lit) {
        ctx.save();
        ctx.shadowColor = colors.glow;
        ctx.shadowBlur = 90 * lit * ctx.getTransform().a;
        ctx.beginPath();
        ctx.ellipse(0, 0, W / 2 - 4, H / 2 - 4, 0, 0, 7);
        ctx.fillStyle = colors.paper;
        ctx.fill();
        ctx.restore();
      }
      const g = ctx.createRadialGradient(0, 10, 10, 0, 0, W / 2);
      g.addColorStop(0, lit ? colors.glow : colors.cold);
      g.addColorStop(1, lit ? colors.paper : colors.cold);
      ctx.beginPath();
      ctx.ellipse(0, 0, W / 2, H / 2, 0, 0, 7);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let y = -H / 2 + 22; y < H / 2; y += 26) {
        ctx.beginPath();
        ctx.ellipse(0, y, W / 2, 10, 0, 0, Math.PI);
        ctx.strokeStyle = 'rgba(80,20,5,.2)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();
      for (const y of [-H / 2 - 8, H / 2 - 14]) box(ctx, W * 0.4, 22, 6, '#2a2320', -W * 0.2, y);
      if (f >= 0) {
        kit.font('Yeseva', size);
        put(ctx, text, size, { fill: colors.text, edge: 'rgba(90,20,5,.8)', width: size * 0.13 });
      }
      ctx.restore();
    });
  },
};
