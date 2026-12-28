import { box, line, SHADE } from './_parts.js';

export default {
  name: 'Stitches',
  author: 'Kiel',
  about: 'A needle sews round every letter, leaving dashes of coloured thread on denim.',
  fonts: ['Paytone One'],
  words: 3,
  colors: { denim: '#34537a', thread: '#ffd166', felt: '#f4efe2' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Paytone One', size: 138, max: 740, leading: 1.22 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 130,
      H = l.rows.length * l.leading + 80;
    box(ctx, W, H, 10, SHADE, -W / 2 + 6, -H / 2 + 11);
    const cloth = kit.layer(`denim${Math.round(W)}.${Math.round(H)}${colors.denim}`, W, H, (g) => {
      g.fillStyle = colors.denim;
      g.beginPath();
      g.roundRect(0, 0, W, H, 10);
      g.fill();
      g.clip();
      g.lineWidth = 3;
      for (let x = -H; x < W; x += 9) {
        g.strokeStyle = x % 18 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)';
        g.beginPath();
        g.moveTo(x, H);
        g.lineTo(x + H, 0);
        g.stroke();
      }
    });
    kit.put(cloth, -W / 2, -H / 2);
    ctx.setLineDash([18, 12]);
    ctx.strokeStyle = colors.thread;
    ctx.lineWidth = 5;
    box(ctx, W - 32, H - 32, 6);
    ctx.stroke();
    ctx.setLineDash([]);
    kit.font('Paytone One', l.size);
    l.boxes.forEach((b) => {
      const k = kit.ramp(t, b.word.start, Math.max(0.14, (b.word.end - b.word.start) * 0.85));
      if (!k) return;
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.fillText(b.text, b.x + 3, b.y + 6);
      ctx.fillStyle = colors.felt;
      ctx.fillText(b.text, b.x, b.y);
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 20, b.y - 140, (b.w + 40) * k, 220);
      ctx.clip();
      ctx.setLineDash([13, 9]);
      ctx.strokeStyle = '#d1495b';
      ctx.lineWidth = 6;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.restore();
      if (k < 1) {
        const x = b.x - 20 + (b.w + 40) * k,
          y = b.y - l.size * 0.35 + Math.sin(t * 46) * 40;
        line(ctx, [[x, y], [x + 60, y - 60]], '#e8edf2', 9);
        line(ctx, [[x + 50, y - 50], [x + 90, y - 30], [x + 120, y - 90]], '#d1495b', 4);
      }
    });
  },
};
